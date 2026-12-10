import { useEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight, Check, MessageSquare } from "lucide-react";
import {
  JOURNEYS,
  JOURNEY_MAP,
  SCREEN_MAP,
  shotSrc,
  type JourneyId,
  type Platform,
  type ViewPlatform,
} from "../data/flows";
import type { CommentPin } from "../lib/pinsStore";
import { PhoneFrame } from "./PhoneFrame";

function centerPillInStrip(container: HTMLElement | null, item: HTMLElement | null) {
  if (!container || !item) return;
  if (container.scrollWidth <= container.clientWidth) return;
  const cRect = container.getBoundingClientRect();
  const iRect = item.getBoundingClientRect();
  const targetLeft = container.scrollLeft + (iRect.left - cRect.left) - (cRect.width - iRect.width) / 2;
  container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
}

interface WalkthroughViewProps {
  journeyId: JourneyId;
  stepIndex: number;
  platform: ViewPlatform;
  pins: CommentPin[];
  activePinId: string | null;
  pinMode: boolean;
  onSelectJourney: (id: JourneyId) => void;
  onStepChange: (index: number) => void;
  onSelectPin: (pin: CommentPin) => void;
  onQuickPlacePin: (screenId: string, coords: { x: number; y: number; platform: Platform }) => void;
  onOpenComment: (screenId: string, preferredPlatform?: Platform) => void;
}

export function WalkthroughView({
  journeyId,
  stepIndex,
  platform,
  pins,
  activePinId,
  pinMode,
  onSelectJourney,
  onStepChange,
  onSelectPin,
  onQuickPlacePin,
  onOpenComment,
}: WalkthroughViewProps) {
  const journey = JOURNEY_MAP.get(journeyId) ?? JOURNEYS[0]!;
  const safeIndex = Math.max(0, Math.min(stepIndex, journey.steps.length - 1));
  const screenId = journey.steps[safeIndex]!;
  const screen = SCREEN_MAP.get(screenId)!;
  const journeyStripRef = useRef<HTMLElement | null>(null);
  const journeyBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const stepStripRef = useRef<HTMLDivElement | null>(null);
  const stepBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStartRef = useRef<{ x: number; y: number; time: number; locked: "x" | "y" | null } | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  useEffect(() => {
    centerPillInStrip(journeyStripRef.current, journeyBtnRefs.current[journey.id] ?? null);
  }, [journey.id]);

  useEffect(() => {
    centerPillInStrip(stepStripRef.current, stepBtnRefs.current[safeIndex] ?? null);
  }, [journey.id, safeIndex]);

  useEffect(() => {
    const platforms: Platform[] = platform === "both" ? ["ios", "android"] : [platform];
    const preloaded: HTMLImageElement[] = [];
    for (const id of journey.steps) {
      for (const p of platforms) {
        const img = new Image();
        img.src = shotSrc(id, p);
        img.decode?.().catch(() => {});
        preloaded.push(img);
      }
    }
    return () => {
      preloaded.length = 0;
    };
  }, [journey.steps, platform]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" && safeIndex < journey.steps.length - 1) onStepChange(safeIndex + 1);
      if (e.key === "ArrowLeft" && safeIndex > 0) onStepChange(safeIndex - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [safeIndex, journey.steps.length, onStepChange]);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    if (pinMode || e.touches.length !== 1) return;
    const t = e.touches[0]!;
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now(), locked: null };
    setDragOffsetX(0);
  }

  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    if (!start || pinMode || e.touches.length !== 1) return;
    const t = e.touches[0]!;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (!start.locked) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      start.locked = Math.abs(dx) > Math.abs(dy) * 1.15 ? "x" : "y";
    }
    if (start.locked !== "x") return;
    const atEdge = (dx > 0 && safeIndex === 0) || (dx < 0 && safeIndex >= journey.steps.length - 1);
    const damped = atEdge ? dx * 0.25 : dx * 0.55;
    setDragOffsetX(Math.max(-56, Math.min(56, damped)));
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    setDragOffsetX(0);
    if (!start || pinMode || start.locked === "y") return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const elapsed = Date.now() - start.time;
    const isHorizontal = Math.abs(dx) > Math.abs(dy) * 1.15;
    const passesThreshold = Math.abs(dx) >= 40 || (Math.abs(dx) >= 24 && elapsed < 240);
    if (!isHorizontal || !passesThreshold) return;
    if (dx < 0 && safeIndex < journey.steps.length - 1) {
      onStepChange(safeIndex + 1);
    } else if (dx > 0 && safeIndex > 0) {
      onStepChange(safeIndex - 1);
    }
  }

  const iosPins = pins.filter((p) => p.screenId === screen.id && p.platform === "ios");
  const androidPins = pins.filter((p) => p.screenId === screen.id && p.platform === "android");

  return (
    <div className="w-full overflow-x-clip">
      <div className="w-full border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
        <nav
          ref={journeyStripRef}
          aria-label="User journeys"
          className="flex w-full min-w-0 max-w-full items-center gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar"
        >
          {JOURNEYS.map((j) => {
            const active = j.id === journey.id;
            return (
              <button
                key={j.id}
                ref={(el) => {
                  journeyBtnRefs.current[j.id] = el;
                }}
                type="button"
                onClick={() => onSelectJourney(j.id)}
                className={[
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all",
                  active
                    ? "text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                ].join(" ")}
                style={active ? { backgroundColor: j.color, borderColor: j.color } : undefined}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: active ? "#F59E0B" : j.color }}
                />
                <span>{j.shortName}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mx-auto w-full max-w-6xl px-3 py-2.5 sm:px-6 sm:py-6">
        <div className="grid gap-3 sm:gap-6 lg:grid-cols-[260px_1fr_320px]">
          <nav aria-label="User journeys" className="hidden space-y-1.5 lg:block">
            <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              User Journeys
            </div>
            {JOURNEYS.map((j) => {
              const active = j.id === journey.id;
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => onSelectJourney(j.id)}
                  className={[
                    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all",
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "border border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                  ].join(" ")}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: active ? "#F59E0B" : j.color }}
                  />
                  <span className="flex-1 truncate">{j.name}</span>
                  <span className={active ? "text-white/75" : "text-slate-400"}>{j.steps.length}</span>
                </button>
              );
            })}
          </nav>

          <div className="min-w-0 flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm sm:p-6">
            <div className="mb-2 flex w-full items-center justify-between gap-2 sm:mb-4">
              <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-500">
                <span className="shrink-0 whitespace-nowrap">
                  {safeIndex + 1}/{journey.steps.length}
                </span>
                <span className="text-slate-300">·</span>
                <span className="truncate font-bold text-slate-900">{screen.title}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => onStepChange(safeIndex - 1)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-35 sm:min-h-[36px] sm:px-3 sm:py-1.5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={safeIndex >= journey.steps.length - 1}
                  onClick={() => onStepChange(safeIndex + 1)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-35 sm:min-h-[36px] sm:px-3 sm:py-1.5"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              ref={stepStripRef}
              className="mb-2.5 flex w-full min-w-0 max-w-full gap-1.5 overflow-x-auto overscroll-x-contain pb-0.5 no-scrollbar sm:mb-5 sm:flex-wrap sm:justify-center"
            >
              {journey.steps.map((id, i) => {
                const st = SCREEN_MAP.get(id);
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      stepBtnRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => onStepChange(i)}
                    className={[
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all",
                      i === safeIndex
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                    ].join(" ")}
                  >
                    {i + 1}. {st?.title}
                  </button>
                );
              })}
            </div>

            <div
              data-testid="walkthrough-swipe-stage"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={() => {
                touchStartRef.current = null;
                setDragOffsetX(0);
              }}
              className="flex w-full justify-center overflow-hidden"
            >
              {platform === "both" ? (
                <div className="grid w-full max-w-[540px] grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <div className="mb-1.5 text-center text-xs font-semibold text-slate-500">iPhone</div>
                    <PhoneFrame
                      key={`${screen.id}-ios`}
                      screenId={screen.id}
                      platform="ios"
                      title={screen.title}
                      hasVideo={screen.hasVideo}
                      videoFile={screen.videoFile}
                      playMotion={true}
                      pins={iosPins}
                      activePinId={activePinId}
                      pinMode={pinMode}
                      onSelectPin={onSelectPin}
                      onPlacePin={(coords) => onQuickPlacePin(screen.id, coords)}
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 text-center text-xs font-semibold text-slate-500">Android</div>
                    <PhoneFrame
                      key={`${screen.id}-android`}
                      screenId={screen.id}
                      platform="android"
                      title={screen.title}
                      hasVideo={screen.hasVideo}
                      videoFile={screen.videoFile}
                      playMotion={true}
                      pins={androidPins}
                      activePinId={activePinId}
                      pinMode={pinMode}
                      onSelectPin={onSelectPin}
                      onPlacePin={(coords) => onQuickPlacePin(screen.id, coords)}
                    />
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    aspectRatio: platform === "ios" ? "1206 / 2622" : "1080 / 2400",
                    transform: dragOffsetX !== 0 ? `translateX(${dragOffsetX}px)` : undefined,
                    transition: dragOffsetX === 0 ? "transform 180ms ease-out" : undefined,
                  }}
                  className="mx-auto h-[clamp(245px,calc(100dvh-298px),480px)] w-auto max-w-full sm:h-auto sm:w-full sm:max-w-[290px]"
                >
                  <PhoneFrame
                    key={`${screen.id}-${platform}`}
                    screenId={screen.id}
                    platform={platform}
                    fillHeight
                    title={screen.title}
                    hasVideo={screen.hasVideo}
                    videoFile={screen.videoFile}
                    playMotion={true}
                    pins={platform === "ios" ? iosPins : androidPins}
                    activePinId={activePinId}
                    pinMode={pinMode}
                    onSelectPin={onSelectPin}
                    onPlacePin={(coords) => onQuickPlacePin(screen.id, coords)}
                  />
                </div>
              )}
            </div>

            <div className="mt-2 flex w-full items-center justify-between gap-2 sm:hidden">
              <span className="text-[11px] text-slate-400">Swipe to switch screens</span>
              <button
                type="button"
                onClick={() => onOpenComment(screen.id, platform === "both" ? "ios" : platform)}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Comment{iosPins.length + androidPins.length > 0 ? ` (${iosPins.length + androidPins.length})` : ""}
              </button>
            </div>
          </div>

          <div className="min-w-0 space-y-3 sm:space-y-4">
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: journey.color }} />
                <span>{journey.name}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{screen.title}</h2>
              <p className="text-sm leading-relaxed text-slate-700">{screen.summary}</p>
              <ul className="space-y-1.5 pt-0.5">
                {screen.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onOpenComment(screen.id, platform === "both" ? "ios" : platform)}
                className="hidden min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 sm:inline-flex"
              >
                <MessageSquare className="h-4 w-4" />
                Leave a comment{iosPins.length + androidPins.length > 0 ? ` (${iosPins.length + androidPins.length})` : ""}
              </button>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">About this flow</div>
              <p className="text-xs leading-relaxed text-slate-600">{journey.summary}</p>
              <ol className="space-y-1 border-t border-slate-100 pt-2.5">
                {journey.steps.map((id, i) => {
                  const st = SCREEN_MAP.get(id);
                  const active = i === safeIndex;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onStepChange(i)}
                        className={[
                          "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors",
                          active
                            ? "bg-slate-900/8 font-bold text-slate-900"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                        ].join(" ")}
                      >
                        <span
                          className={[
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                            active ? "bg-slate-900 text-amber-400" : "bg-slate-100 text-slate-500",
                          ].join(" ")}
                        >
                          {i + 1}
                        </span>
                        <span className="truncate">{st?.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="hidden text-[11px] text-slate-400 lg:block">
                Tip: Use ← and → arrow keys to step through.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
