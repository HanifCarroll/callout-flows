import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { Check, Film, Plus } from "lucide-react";
import { shotSrc, thumbSrc, videoSrc, type Platform } from "../data/flows";
import type { CommentPin } from "../lib/pinsStore";

interface PhoneFrameProps {
  screenId: string;
  platform: Platform;
  title: string;
  customImageSrc?: string;
  hasVideo?: boolean;
  videoFile?: string;
  playMotion?: boolean;
  pins?: CommentPin[];
  activePinId?: string | null;
  pinMode?: boolean;
  pinTapAlways?: boolean;
  pendingPin?: { x: number; y: number } | null;
  compact?: boolean;
  fillHeight?: boolean;
  onSelectPin?: (pin: CommentPin) => void;
  onPlacePin?: (coords: { x: number; y: number; platform: Platform }) => void;
  onClickScreen?: () => void;
}

export function PhoneFrame({
  screenId,
  platform,
  title,
  customImageSrc,
  hasVideo,
  videoFile,
  playMotion = false,
  pins = [],
  activePinId = null,
  pinMode = false,
  pinTapAlways = false,
  pendingPin = null,
  compact = false,
  fillHeight = false,
  onSelectPin,
  onPlacePin,
  onClickScreen,
}: PhoneFrameProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imgUrl = customImageSrc ?? (compact ? thumbSrc(screenId, platform) : shotSrc(screenId, platform));
  const showVideo = Boolean(hasVideo && videoFile && playMotion && !pinMode && !pendingPin && !videoFailed);
  const imgW = compact ? 440 : platform === "ios" ? 1206 : 1080;
  const imgH = compact ? (platform === "ios" ? 957 : 978) : platform === "ios" ? 2622 : 2400;
  const isLoaded = loadedSrc === imgUrl;

  useEffect(() => {
    setVideoFailed(false);
  }, [screenId, platform, videoFile]);

  const imgRef = useCallback(
    (el: HTMLImageElement | null) => {
      if (el && el.complete && el.naturalWidth > 0) {
        setLoadedSrc(imgUrl);
      }
    },
    [imgUrl],
  );

  function handleSurfaceClick(e: MouseEvent<HTMLDivElement>) {
    if ((pinMode || pinTapAlways) && onPlacePin) {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      onPlacePin({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), platform });
      return;
    }
    onClickScreen?.();
  }

  return (
    <div
      onClick={handleSurfaceClick}
      className={[
        "relative overflow-hidden bg-slate-900 select-none",
        fillHeight ? "h-full w-full" : "w-full",
        compact
          ? "rounded-xl border border-slate-200/90"
          : "rounded-[26px] border-[5px] border-slate-900 shadow-xl transition-all duration-200",
        pinMode
          ? "cursor-crosshair ring-2 ring-amber-500 ring-offset-2"
          : pinTapAlways
            ? "cursor-crosshair"
            : onClickScreen
              ? "cursor-pointer"
              : "",
      ].join(" ")}
      style={{ aspectRatio: platform === "ios" ? "1206 / 2622" : "1080 / 2400" }}
    >
      {showVideo && videoFile ? (
        <video
          key={`${platform}-${videoFile}`}
          src={videoSrc(videoFile, platform)}
          poster={imgUrl}
          autoPlay
          loop
          muted
          playsInline
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          {!isLoaded && !compact && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-gradient-to-b from-slate-800 via-slate-900 to-slate-800"
            />
          )}
          <img
            key={imgUrl}
            ref={imgRef}
            src={imgUrl}
            alt={`${title} (${platform === "ios" ? "iPhone" : "Android"})`}
            width={imgW}
            height={imgH}
            decoding="async"
            draggable={false}
            onLoad={() => setLoadedSrc(imgUrl)}
            className={[
              "h-full w-full object-cover",
              compact ? "" : isLoaded ? "opacity-100 transition-opacity duration-150" : "opacity-0",
            ].join(" ")}
          />
        </>
      )}

      {hasVideo && !videoFailed && (
        <div
          className={[
            "pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
            compact ? "" : "backdrop-blur-sm",
            showVideo ? "bg-slate-950/90 text-amber-400" : "bg-slate-900/80 text-white",
          ].join(" ")}
        >
          <Film className="h-3 w-3" />
          {showVideo ? "Playing" : "Motion"}
        </div>
      )}

      {pins.map((pin, idx) => {
        const isActive = pin.id === activePinId;
        return (
          <button
            key={pin.id}
            type="button"
            title={`${pin.author}: ${pin.body}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPin?.(pin);
            }}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
          >
            {isActive && (
              <span className="pin-halo pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full bg-amber-500/60" />
            )}
            <span
              className={[
                "relative flex items-center justify-center rounded-full border-2 border-white font-bold shadow-md transition-transform duration-150 group-hover:scale-115",
                compact ? "h-5 w-5 text-[10px]" : "h-7 w-7 text-xs",
                pin.resolved
                  ? "bg-emerald-600 text-white"
                  : isActive
                    ? "scale-115 bg-amber-500 text-slate-950 ring-2 ring-amber-300"
                    : "bg-slate-900 text-amber-400",
              ].join(" ")}
            >
              {pin.resolved ? <Check className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} /> : idx + 1}
            </span>
          </button>
        );
      })}

      {pendingPin && (
        <span
          style={{ left: `${pendingPin.x}%`, top: `${pendingPin.y}%` }}
          className="pointer-events-none absolute z-30 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-amber-500 text-slate-950 shadow-lg"
        >
          <span className="pin-halo absolute left-1/2 top-1/2 h-8 w-8 rounded-full bg-amber-400/70" />
          <Plus className="relative h-4 w-4" />
        </span>
      )}
    </div>
  );
}
