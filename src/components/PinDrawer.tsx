import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Check, CheckCircle2, Copy, MapPin, RotateCcw, Send, Trash2, X } from "lucide-react";
import { JOURNEY_MAP, LAUNCHER_VARIANTS, SCREEN_MAP, type Platform } from "../data/flows";
import type { CommentPin } from "../lib/pinsStore";
import { PhoneFrame } from "./PhoneFrame";

const AUTHOR_STORAGE_KEY = "callout_flows_author";
const QUICK_AUTHORS = ["Carla (Ops)", "Devon (Tech)", "Ray (Owner)"];

interface PinDrawerProps {
  screenId: string;
  platform: Platform;
  pins: CommentPin[];
  activePinId: string | null;
  pendingCoords: { x: number; y: number; platform: Platform } | null;
  autoFocusComposer?: boolean;
  demoEdited: boolean;
  onPlatformChange: (p: Platform) => void;
  onClose: () => void;
  onSelectPin: (pin: CommentPin | null) => void;
  onStartPlacePin: (coords: { x: number; y: number; platform: Platform }) => void;
  onCancelPlacePin: () => void;
  onCreatePin: (input: { screenId: string; platform: Platform; x: number; y: number; author: string; body: string }) => void;
  onToggleResolved: (pin: CommentPin) => void;
  onDeletePin: (pinId: string) => void;
  onAddReply: (pinId: string, author: string, body: string) => void;
  onResetDemo: () => void;
}

export function PinDrawer({
  screenId,
  platform,
  pins,
  activePinId,
  pendingCoords,
  autoFocusComposer = false,
  demoEdited,
  onPlatformChange,
  onClose,
  onSelectPin,
  onStartPlacePin,
  onCancelPlacePin,
  onCreatePin,
  onToggleResolved,
  onDeletePin,
  onAddReply,
  onResetDemo,
}: PinDrawerProps) {
  const screen = SCREEN_MAP.get(screenId);
  const launcher = LAUNCHER_VARIANTS.find((v) => v.id === screenId);
  const journey = screen ? JOURNEY_MAP.get(screen.journey) : undefined;

  const [author, setAuthor] = useState(() => {
    try {
      return localStorage.getItem(AUTHOR_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const [editingAuthor, setEditingAuthor] = useState(false);
  const [customAuthorMode, setCustomAuthorMode] = useState(false);
  const [body, setBody] = useState("");
  const [replyText, setReplyText] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const commentsEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (pendingCoords) {
      onPlatformChange(pendingCoords.platform);
      composerRef.current?.focus();
    }
  }, [pendingCoords, onPlatformChange]);

  useEffect(() => {
    if (autoFocusComposer && author) {
      composerRef.current?.focus();
    }
  }, [autoFocusComposer, author, screenId]);

  const screenPins = pins.filter((p) => p.screenId === screenId && p.platform === platform);
  const otherPlatformCount = pins.filter((p) => p.screenId === screenId && p.platform !== platform).length;

  function persistAuthor(name: string, collapse = true) {
    setAuthor(name);
    if (name.trim()) {
      try {
        localStorage.setItem(AUTHOR_STORAGE_KEY, name.trim());
      } catch {
        // Ignore
      }
      if (collapse) {
        setEditingAuthor(false);
        setCustomAuthorMode(false);
      }
      setError("");
    }
  }

  function submitNewComment(e?: FormEvent) {
    e?.preventDefault();
    if (!author.trim()) {
      setError("Pick your name below first.");
      setEditingAuthor(true);
      return;
    }
    if (!body.trim()) {
      setError("Write a comment before posting.");
      composerRef.current?.focus();
      return;
    }
    setError("");
    persistAuthor(author, true);
    const coords =
      pendingCoords && pendingCoords.platform === platform
        ? { x: pendingCoords.x, y: pendingCoords.y, platform: pendingCoords.platform }
        : { x: 86, y: 14, platform };
    onCreatePin({
      screenId,
      platform: coords.platform,
      x: coords.x,
      y: coords.y,
      author: author.trim(),
      body: body.trim(),
    });
    setBody("");
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
    requestAnimationFrame(() => {
      commentsEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function handleComposerKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      submitNewComment();
    }
  }

  function submitReply(e: FormEvent, pinId: string) {
    e.preventDefault();
    if (!author.trim() || !replyText.trim()) {
      setError("Pick your name and type a reply.");
      return;
    }
    setError("");
    persistAuthor(author, true);
    onAddReply(pinId, author.trim(), replyText.trim());
    setReplyText("");
  }

  function copyLink() {
    const url = new URL(window.location.href);
    url.searchParams.set("screen", screenId);
    url.searchParams.set("platform", platform);
    if (activePinId) url.searchParams.set("pin", activePinId);
    else url.searchParams.delete("pin");
    void navigator.clipboard?.writeText(url.toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const title = screen?.title ?? launcher?.title ?? screenId;
  const customImageSrc = launcher ? (platform === "ios" ? launcher.iosSrc : launcher.androidSrc) : undefined;
  const hasActiveSpot = Boolean(pendingCoords && pendingCoords.platform === platform);
  const showNamePicker = !author.trim() || editingAuthor;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 hidden bg-slate-900/25 backdrop-blur-[1px] sm:block"
      />

      <aside className="fixed inset-0 z-50 flex w-full flex-col bg-white shadow-2xl sm:inset-y-0 sm:left-auto sm:max-w-[460px] sm:border-l sm:border-slate-200">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="min-w-0">
            {journey && (
              <div className="mb-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: journey.color }} />
                <span>{journey.shortName}</span>
              </div>
            )}
            <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={copyLink}
              title="Copy direct link to this screen"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Share"}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto overflow-x-clip px-4 py-3.5 sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
              {(["ios", "android"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPlatformChange(p)}
                  className={[
                    "min-h-[32px] rounded-md px-3 py-1 transition-all",
                    platform === p ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900",
                  ].join(" ")}
                >
                  {p === "ios" ? "iPhone" : "Android"}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-amber-500" />
              {hasActiveSpot ? "Spot pinned · tap to move" : "Tap screen to pin a spot"}
            </span>
          </div>

          <div className="mx-auto max-w-[205px] sm:max-w-[235px]">
            <PhoneFrame
              screenId={screenId}
              platform={platform}
              title={title}
              customImageSrc={customImageSrc}
              hasVideo={screen?.hasVideo}
              videoFile={screen?.videoFile}
              playMotion={true}
              pins={screenPins}
              activePinId={activePinId}
              pinTapAlways={true}
              pendingPin={hasActiveSpot ? pendingCoords : null}
              onSelectPin={(pin) => onSelectPin(pin)}
              onPlacePin={(coords) => {
                onStartPlacePin(coords);
                composerRef.current?.focus();
              }}
            />
          </div>

          {screen && (
            <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-700">
              <p className="font-medium text-slate-900">{screen.summary}</p>
              <p className="text-slate-600">{screen.notes}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-[11px] text-amber-950">
            <span>Public demo sandbox · pins save locally in your browser</span>
            {demoEdited && (
              <button
                type="button"
                onClick={onResetDemo}
                className="shrink-0 font-bold text-amber-900 underline hover:text-slate-950"
              >
                Reset demo
              </button>
            )}
          </div>

          <div className="space-y-2.5 pb-1">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Comments on {platform === "ios" ? "iPhone" : "Android"} ({screenPins.length})
              </h3>
              {otherPlatformCount > 0 && (
                <button
                  type="button"
                  onClick={() => onPlatformChange(platform === "ios" ? "android" : "ios")}
                  className="text-xs font-medium text-slate-900 underline hover:text-amber-700"
                >
                  +{otherPlatformCount} on {platform === "ios" ? "Android" : "iPhone"}
                </button>
              )}
            </div>

            {screenPins.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 px-4 py-4 text-center text-xs text-slate-500">
                No comments yet. Type below to leave a comment—or tap anywhere on the screen above to point to a
                specific spot.
              </p>
            ) : (
              screenPins.map((pin, idx) => {
                const isSelected = pin.id === activePinId;
                return (
                  <div
                    key={pin.id}
                    onClick={() => onSelectPin(pin)}
                    className={[
                      "cursor-pointer rounded-xl border p-3 transition-all",
                      isSelected
                        ? "border-amber-400 bg-amber-50/40 ring-1 ring-amber-200"
                        : "border-slate-200 bg-white hover:border-slate-300",
                      pin.resolved ? "opacity-70" : "",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={[
                            "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                            pin.resolved
                              ? "bg-emerald-600 text-white"
                              : isSelected
                                ? "bg-amber-500 text-slate-950"
                                : "bg-slate-900 text-amber-400",
                          ].join(" ")}
                        >
                          {pin.resolved ? <Check className="h-3 w-3" /> : idx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{pin.author}</span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(pin.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onToggleResolved(pin)}
                          title={pin.resolved ? "Reopen comment" : "Mark resolved"}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-700"
                        >
                          {pin.resolved ? <RotateCcw className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePin(pin.id)}
                          title="Delete comment"
                          className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-800">{pin.body}</p>

                    {pin.replies.length > 0 && (
                      <div className="mt-2.5 space-y-2 border-l-2 border-slate-200 pl-3">
                        {pin.replies.map((reply) => (
                          <div key={reply.id} className="text-xs">
                            <span className="font-semibold text-slate-800">{reply.author}</span>{" "}
                            <span className="text-[10px] text-slate-400">
                              {new Date(reply.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                            </span>
                            <p className="mt-0.5 whitespace-pre-wrap text-slate-700">{reply.body}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {isSelected && (
                      <form
                        onSubmit={(e) => submitReply(e, pin.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2.5 space-y-2 border-t border-slate-200/80 pt-2.5"
                      >
                        {!author && (
                          <div className="flex flex-wrap gap-1.5">
                            {QUICK_AUTHORS.map((name) => (
                              <button
                                key={name}
                                type="button"
                                onClick={() => persistAuthor(name, true)}
                                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                {name}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder={author ? `Reply as ${author}…` : "Select your name above to reply…"}
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base outline-none focus:border-slate-900 sm:py-1.5 sm:text-xs"
                          />
                          <button
                            type="submit"
                            disabled={!replyText.trim() || !author.trim()}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                          >
                            Reply
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })
            )}
            <div ref={commentsEndRef} />
          </div>
        </div>

        <form
          onSubmit={(e) => submitNewComment(e)}
          className="shrink-0 space-y-2 border-t border-slate-200 bg-slate-50/95 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
        >
          {showNamePicker ? (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-600">Your name:</span>
                {QUICK_AUTHORS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      persistAuthor(name, true);
                      composerRef.current?.focus();
                    }}
                    className={[
                      "min-h-[30px] rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                      author === name
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                    ].join(" ")}
                  >
                    {name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomAuthorMode((v) => !v)}
                  className="min-h-[30px] rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Other
                </button>
              </div>
              {customAuthorMode && (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => persistAuthor(e.target.value, false)}
                    placeholder="Type your name…"
                    maxLength={60}
                    autoFocus
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-base outline-none focus:border-slate-900 sm:text-xs"
                  />
                  {author.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAuthor(false);
                        setCustomAuthorMode(false);
                        composerRef.current?.focus();
                      }}
                      className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-300"
                    >
                      Done
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>
                Commenting as <strong className="text-slate-800">{author}</strong>{" "}
                <button
                  type="button"
                  onClick={() => setEditingAuthor(true)}
                  className="ml-1 font-semibold text-slate-900 underline hover:text-amber-700"
                >
                  Change
                </button>
              </span>
              {hasActiveSpot ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                  <MapPin className="h-3 w-3" />
                  Spot pinned
                  <button
                    type="button"
                    onClick={onCancelPlacePin}
                    className="ml-0.5 underline hover:text-amber-950"
                  >
                    Clear
                  </button>
                </span>
              ) : justSaved ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <Check className="h-3.5 w-3.5" /> Comment saved
                </span>
              ) : null}
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              ref={composerRef}
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={handleComposerKeyDown}
              placeholder={hasActiveSpot ? "Comment on the pinned spot…" : "Write a comment on this screen…"}
              rows={2}
              maxLength={1000}
              className="flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-base leading-snug outline-none focus:border-slate-900 sm:text-xs"
            />
            <button
              type="submit"
              disabled={!body.trim()}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-40 sm:min-h-[40px] sm:text-xs"
            >
              <Send className="h-3.5 w-3.5 text-amber-400" />
              Post
            </button>
          </div>
          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
        </form>
      </aside>
    </>
  );
}
