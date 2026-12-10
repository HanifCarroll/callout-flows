import { MessageSquare } from "lucide-react";
import { LAUNCHER_VARIANTS, type Platform } from "../data/flows";
import type { CommentPin } from "../lib/pinsStore";
import { PhoneFrame } from "./PhoneFrame";

interface LauncherIconsViewProps {
  pins: CommentPin[];
  activePinId: string | null;
  pinMode: boolean;
  onInspect: (screenId: string, preferredPlatform?: Platform, openComposer?: boolean) => void;
  onSelectPin: (pin: CommentPin) => void;
  onQuickPlacePin: (screenId: string, coords: { x: number; y: number; platform: Platform }) => void;
}

export function LauncherIconsView({
  pins,
  activePinId,
  pinMode,
  onInspect,
  onSelectPin,
  onQuickPlacePin,
}: LauncherIconsViewProps) {
  return (
    <div className="mx-auto w-full max-w-5xl overflow-x-clip px-3 py-4 sm:px-6 sm:py-6">
      <div className="mb-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-slate-600 shadow-xs sm:px-5">
        <strong className="text-slate-900">Home Screen Comparison:</strong> Compare both Callout app icon directions
        captured live on iPhone and Android home screens, and tap either screen to pin feedback.
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {LAUNCHER_VARIANTS.map((launcher) => {
          const iosPins = pins.filter((p) => p.screenId === launcher.id && p.platform === "ios");
          const androidPins = pins.filter((p) => p.screenId === launcher.id && p.platform === "android");
          const openCount = [...iosPins, ...androidPins].filter((p) => !p.resolved).length;

          return (
            <section
              key={launcher.id}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-slate-900 sm:text-lg">{launcher.title}</h2>
                  <p className="mt-1 mb-4 text-xs leading-relaxed text-slate-600 sm:text-sm">{launcher.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onInspect(launcher.id, "ios", true)}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Comment{openCount > 0 ? ` (${openCount})` : ""}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="min-w-0">
                  <div className="mb-1.5 text-center text-xs font-semibold text-slate-500">iPhone Home Screen</div>
                  <PhoneFrame
                    screenId={launcher.id}
                    platform="ios"
                    title={launcher.title}
                    customImageSrc={launcher.iosSrc}
                    pins={iosPins}
                    activePinId={activePinId}
                    pinMode={pinMode}
                    onSelectPin={onSelectPin}
                    onPlacePin={(coords) => onQuickPlacePin(launcher.id, coords)}
                    onClickScreen={() => onInspect(launcher.id, "ios", true)}
                  />
                </div>
                <div className="min-w-0">
                  <div className="mb-1.5 text-center text-xs font-semibold text-slate-500">Android App Launcher</div>
                  <PhoneFrame
                    screenId={launcher.id}
                    platform="android"
                    title={launcher.title}
                    customImageSrc={launcher.androidSrc}
                    pins={androidPins}
                    activePinId={activePinId}
                    pinMode={pinMode}
                    onSelectPin={onSelectPin}
                    onPlacePin={(coords) => onQuickPlacePin(launcher.id, coords)}
                    onClickScreen={() => onInspect(launcher.id, "android", true)}
                  />
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
