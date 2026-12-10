import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Grid2x2,
  Map as MapIcon,
  MessageSquare,
  MessageSquarePlus,
  Play,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  JOURNEYS,
  JOURNEY_MAP,
  SCREENS,
  SCREEN_MAP,
  type JourneyId,
  type Platform,
  type ViewPlatform,
} from "./data/flows";
import {
  addPinReplyInList,
  createPinInList,
  deletePinInList,
  hasDemoEdits,
  loadPins,
  resetDemoPins,
  togglePinResolvedInList,
  type CommentPin,
} from "./lib/pinsStore";
import { FlowCanvas } from "./components/FlowCanvas";
import { LauncherIconsView } from "./components/LauncherIconsView";
import { PhoneFrame } from "./components/PhoneFrame";
import { PinDrawer } from "./components/PinDrawer";
import { WalkthroughView } from "./components/WalkthroughView";

type ViewMode = "map" | "walkthrough" | "grid" | "icons";

const NAV_ITEMS = [
  { id: "map", label: "Flow Map", shortLabel: "Flow Map", icon: MapIcon },
  { id: "walkthrough", label: "Walkthrough", shortLabel: "Walkthrough", icon: Play },
  { id: "grid", label: "All Screens", shortLabel: "Screens", icon: Grid2x2 },
  { id: "icons", label: "App Icons", shortLabel: "Icons", icon: Sparkles },
] as const;

function getInitialMode(): ViewMode {
  if (typeof window === "undefined") return "map";
  const m = new URLSearchParams(window.location.search).get("mode");
  if (m === "map" || m === "walkthrough" || m === "grid" || m === "icons") return m;
  return window.innerWidth < 768 ? "walkthrough" : "map";
}

export default function App() {
  const [mode, setMode] = useState<ViewMode>(getInitialMode);
  const [activeJourney, setActiveJourney] = useState<JourneyId | "all">("all");
  const [walkthroughJourney, setWalkthroughJourney] = useState<JourneyId>("todays-route");
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [platform, setPlatform] = useState<ViewPlatform>("ios");
  const [search, setSearch] = useState("");
  const [pinMode, setPinMode] = useState(false);

  const [pins, setPins] = useState<CommentPin[]>(() => loadPins());
  const [demoEdited, setDemoEdited] = useState(() => hasDemoEdits());
  const [inspectedScreen, setInspectedScreen] = useState<string | null>(null);
  const [inspectorPlatform, setInspectorPlatform] = useState<Platform>("ios");
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [pendingPin, setPendingPin] = useState<{ x: number; y: number; platform: Platform } | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ screenId: string; nonce: number } | null>(null);
  const [showPinsList, setShowPinsList] = useState(false);
  const [focusComposer, setFocusComposer] = useState(false);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth < 768) {
        setPlatform((prev) => (prev === "both" ? "ios" : prev));
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("screen");
    const p = params.get("platform");
    const pin = params.get("pin");
    const m = params.get("mode");
    if (m === "map" || m === "walkthrough" || m === "grid" || m === "icons") setMode(m);
    if (p === "ios" || p === "android") {
      setPlatform(p);
      setInspectorPlatform(p);
    }
    if (s) {
      setInspectedScreen(s);
      setFocusRequest({ screenId: s, nonce: Date.now() });
    }
    if (pin) setActivePinId(pin);
  }, []);

  const openPins = useMemo(() => pins.filter((p) => !p.resolved), [pins]);

  const handleInspect = useCallback(
    (screenId: string, preferredPlatform?: Platform, openComposer = false) => {
      setInspectedScreen(screenId);
      setInspectorPlatform(preferredPlatform ?? (platform === "both" ? "ios" : platform));
      setPendingPin(null);
      setFocusComposer(openComposer);
      setFocusRequest({ screenId, nonce: Date.now() });
    },
    [platform],
  );

  const handleSelectPin = useCallback((pin: CommentPin) => {
    setInspectedScreen(pin.screenId);
    setInspectorPlatform(pin.platform);
    setActivePinId(pin.id);
    setPendingPin(null);
    setShowPinsList(false);
    setFocusRequest({ screenId: pin.screenId, nonce: Date.now() });
  }, []);

  const handleQuickPlacePin = useCallback(
    (screenId: string, coords: { x: number; y: number; platform: Platform }) => {
      setInspectedScreen(screenId);
      setInspectorPlatform(coords.platform);
      setPendingPin(coords);
      setActivePinId(null);
      setFocusComposer(true);
      setPinMode(false);
    },
    [],
  );

  const handleCreatePin = useCallback(
    (input: { screenId: string; platform: Platform; x: number; y: number; author: string; body: string }) => {
      setPins((prev) => {
        const res = createPinInList(prev, input);
        setActivePinId(res.created.id);
        return res.pins;
      });
      setPendingPin(null);
      setDemoEdited(true);
    },
    [],
  );

  const handleToggleResolved = useCallback((pin: CommentPin) => {
    setPins((prev) => togglePinResolvedInList(prev, pin.id, !pin.resolved));
    setDemoEdited(true);
  }, []);

  const handleDeletePin = useCallback(
    (pinId: string) => {
      setPins((prev) => deletePinInList(prev, pinId));
      setDemoEdited(true);
      if (activePinId === pinId) setActivePinId(null);
    },
    [activePinId],
  );

  const handleAddReply = useCallback((pinId: string, author: string, body: string) => {
    setPins((prev) => addPinReplyInList(prev, pinId, author, body).pins);
    setDemoEdited(true);
  }, []);

  const handleResetDemo = useCallback(() => {
    setPins(resetDemoPins());
    setDemoEdited(false);
    setActivePinId(null);
    setPendingPin(null);
  }, []);

  const filteredScreens = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SCREENS.filter((s) => {
      if (activeJourney !== "all" && s.journey !== activeJourney) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q)
      );
    });
  }, [activeJourney, search]);

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || mode !== "map") return [];
    return SCREENS.filter(
      (s) => s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q),
    ).slice(0, 6);
  }, [search, mode]);

  return (
    <div className="flex h-[100dvh] w-full max-w-full flex-col overflow-hidden bg-slate-50">
      <header className="z-30 flex w-full max-w-full shrink-0 items-center justify-between gap-1.5 overflow-x-clip border-b border-slate-800 bg-slate-950 px-2.5 py-2 text-white shadow-sm sm:gap-3 sm:px-4 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 ring-1 ring-white/10 sm:h-9 sm:w-9">
            <img src="/callout-icon.png" alt="Callout" className="h-5 w-5 object-contain sm:h-6 sm:w-6" />
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-bold tracking-tight text-white sm:text-base">Callout</span>
            <span className="hidden rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-400/30 xl:inline-flex">
              Public Demo
            </span>
          </div>
        </div>

        <div className="hidden rounded-xl bg-white/10 p-1 text-xs font-semibold md:inline-flex">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => setMode(id)}
              className={[
                "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 transition-all",
                mode === id ? "bg-white text-slate-950 shadow-xs" : "text-slate-300 hover:bg-white/10 hover:text-white",
              ].join(" ")}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {mode !== "icons" && (
            <div className="inline-flex items-center rounded-lg bg-white/10 p-0.5 text-[11px] font-semibold sm:text-xs">
              {(
                [
                  { id: "ios", label: "iPhone", desktopOnly: false },
                  { id: "android", label: "Android", desktopOnly: false },
                  { id: "both", label: "Side by side", desktopOnly: true },
                ] as const
              ).map(({ id, label, desktopOnly }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPlatform(id)}
                  className={[
                    "whitespace-nowrap rounded-md px-2 py-1 transition-all sm:px-2.5",
                    desktopOnly ? "hidden md:inline-block" : "",
                    platform === id ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white",
                  ].join(" ")}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setPinMode((v) => !v)}
            aria-label="Pin a comment on a screen"
            className={[
              "hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all",
              pinMode
                ? "bg-amber-500 text-slate-950 ring-2 ring-amber-300"
                : "bg-white/12 text-white hover:bg-white/20",
            ].join(" ")}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>{pinMode ? "Click a spot…" : "Comment"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPinsList((v) => !v)}
            className="relative inline-flex items-center gap-1 rounded-lg bg-white/12 px-2 py-1.5 text-xs font-semibold text-white hover:bg-white/20 sm:gap-1.5 sm:px-2.5"
            title="All feedback pins"
            aria-label={`All feedback pins (${openPins.length} open)`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{openPins.length}</span>
          </button>
        </div>
      </header>

      {(mode === "map" || mode === "grid") && (
        <div className="z-20 flex w-full max-w-full shrink-0 flex-col gap-2 overflow-x-clip border-b border-slate-200 bg-white px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="flex w-full min-w-0 max-w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-0.5 no-scrollbar sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setActiveJourney("all")}
              className={[
                "inline-flex h-8 shrink-0 items-center rounded-full border px-3 text-xs font-semibold transition-all",
                activeJourney === "all"
                  ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              ].join(" ")}
            >
              All ({SCREENS.length})
            </button>
            {JOURNEYS.map((j) => {
              const active = activeJourney === j.id;
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => setActiveJourney(j.id)}
                  className={[
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all",
                    active ? "text-white shadow-xs" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                  ].join(" ")}
                  style={active ? { backgroundColor: j.color, borderColor: j.color } : undefined}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? "#F59E0B" : j.color }}
                  />
                  {j.shortName}
                </button>
              );
            })}
          </div>

          <div className="relative w-full shrink-0 sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search screens…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-base outline-none focus:border-slate-900 focus:bg-white sm:text-xs"
            />
            {searchMatches.length > 0 && (
              <div className="absolute right-0 top-full z-40 mt-1 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                {searchMatches.map((s) => {
                  const j = JOURNEY_MAP.get(s.journey);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSearch("");
                        handleInspect(s.id);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-100"
                    >
                      <span className="font-semibold text-slate-800">{s.title}</span>
                      <span className="text-[11px] text-slate-400">{j?.shortName}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <main
        className={
          mode === "map"
            ? "relative min-h-0 w-full max-w-full flex-1 overflow-hidden touch-none"
            : "relative min-h-0 w-full max-w-full flex-1 overflow-y-auto overflow-x-clip"
        }
      >
        {pinMode && (
          <div className="fixed left-1/2 top-16 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg">
            <span>Click any spot on a screen to leave a comment</span>
            <button
              type="button"
              onClick={() => setPinMode(false)}
              className="rounded-full bg-slate-950/15 px-2.5 py-0.5 text-[11px] font-bold hover:bg-slate-950/25"
            >
              Cancel
            </button>
          </div>
        )}

        {mode === "map" && (
          <FlowCanvas
            activeJourney={activeJourney}
            platform={platform}
            pins={pins}
            activeScreenId={inspectedScreen}
            activePinId={activePinId}
            pinMode={pinMode}
            focusRequest={focusRequest}
            onInspect={handleInspect}
            onSelectPin={handleSelectPin}
            onQuickPlacePin={handleQuickPlacePin}
          />
        )}

        {mode === "walkthrough" && (
          <WalkthroughView
            journeyId={walkthroughJourney}
            stepIndex={walkthroughStep}
            platform={platform}
            pins={pins}
            activePinId={activePinId}
            pinMode={pinMode}
            onSelectJourney={(id) => {
              setWalkthroughJourney(id);
              setWalkthroughStep(0);
            }}
            onStepChange={setWalkthroughStep}
            onSelectPin={handleSelectPin}
            onQuickPlacePin={handleQuickPlacePin}
            onOpenComment={(screenId, plat) => handleInspect(screenId, plat, true)}
          />
        )}

        {mode === "grid" && (
          <div className="mx-auto w-full max-w-7xl overflow-x-clip px-3 py-4 sm:px-6 sm:py-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {filteredScreens.map((screen) => {
                const j = JOURNEY_MAP.get(screen.journey);
                const sPins = pins.filter((p) => p.screenId === screen.id);
                const openCount = sPins.filter((p) => !p.resolved).length;
                const activePlat: Platform = platform === "both" ? "ios" : platform;
                return (
                  <div
                    key={screen.id}
                    className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm transition-shadow hover:shadow-md sm:p-3.5"
                  >
                    <div className="mb-2 flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: j?.color }} />
                          <span className="truncate">{j?.shortName}</span>
                        </div>
                        <h3 className="truncate text-xs font-bold text-slate-900 sm:text-sm">{screen.title}</h3>
                      </div>
                      {openCount > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                          <MessageSquare className="h-2.5 w-2.5" /> {openCount}
                        </span>
                      )}
                    </div>
                    <PhoneFrame
                      screenId={screen.id}
                      platform={activePlat}
                      title={screen.title}
                      hasVideo={screen.hasVideo}
                      videoFile={screen.videoFile}
                      playMotion={false}
                      pins={sPins.filter((p) => p.platform === activePlat)}
                      activePinId={activePinId}
                      pinMode={pinMode}
                      compact
                      onSelectPin={handleSelectPin}
                      onPlacePin={(coords) => handleQuickPlacePin(screen.id, coords)}
                      onClickScreen={() => handleInspect(screen.id, activePlat)}
                    />
                    <p className="mt-2 line-clamp-2 flex-1 text-[11px] leading-relaxed text-slate-600 sm:mt-2.5 sm:text-xs">
                      {screen.summary}
                    </p>
                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleInspect(screen.id, activePlat)}
                        className="text-xs font-semibold text-slate-900 hover:underline"
                      >
                        Inspect →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {mode === "icons" && (
          <LauncherIconsView
            pins={pins}
            activePinId={activePinId}
            pinMode={pinMode}
            onInspect={handleInspect}
            onSelectPin={handleSelectPin}
            onQuickPlacePin={handleQuickPlacePin}
          />
        )}

        {showPinsList && (
          <div className="fixed inset-x-3 top-14 z-40 max-h-[70dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:inset-x-auto sm:right-4 sm:top-16 sm:w-80">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                All Comments ({pins.length})
              </h3>
              <div className="flex items-center gap-2">
                {demoEdited && (
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPinsList(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  Close
                </button>
              </div>
            </div>
            {pins.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No comments yet. Open any screen—or tap <strong>Comment</strong>—to leave feedback.
              </p>
            ) : (
              <div className="space-y-2">
                {pins.map((pin) => {
                  const scr = SCREEN_MAP.get(pin.screenId);
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => handleSelectPin(pin)}
                      className={[
                        "w-full rounded-xl border p-2.5 text-left text-xs transition-colors hover:bg-slate-50",
                        pin.resolved ? "border-emerald-200 bg-emerald-50/30 opacity-75" : "border-slate-200",
                      ].join(" ")}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">{pin.author}</span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                          <Smartphone className="h-3 w-3" />
                          {pin.platform === "ios" ? "iPhone" : "Android"} · {scr?.title ?? pin.screenId}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-slate-700">{pin.body}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {inspectedScreen && (
          <PinDrawer
            screenId={inspectedScreen}
            platform={inspectorPlatform}
            pins={pins}
            activePinId={activePinId}
            pendingCoords={pendingPin}
            autoFocusComposer={focusComposer}
            demoEdited={demoEdited}
            onPlatformChange={setInspectorPlatform}
            onClose={() => {
              setInspectedScreen(null);
              setPendingPin(null);
              setActivePinId(null);
              setFocusComposer(false);
            }}
            onSelectPin={(pin) => setActivePinId(pin?.id ?? null)}
            onStartPlacePin={(coords) => setPendingPin(coords)}
            onCancelPlacePin={() => setPendingPin(null)}
            onCreatePin={handleCreatePin}
            onToggleResolved={handleToggleResolved}
            onDeletePin={handleDeletePin}
            onAddReply={handleAddReply}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      <nav
        aria-label="Views"
        className="z-30 grid w-full max-w-full shrink-0 grid-cols-4 overflow-x-clip border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        {NAV_ITEMS.map(({ id, shortLabel, icon: Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={[
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors",
                active ? "text-slate-950" : "text-slate-500 hover:text-slate-800",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  active ? "bg-amber-400/25 text-slate-950" : "",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
