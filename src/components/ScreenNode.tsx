import { memo, useState } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { MessageSquare } from "lucide-react";
import { JOURNEY_MAP, type Platform, type ScreenDef, type ViewPlatform } from "../data/flows";
import type { CommentPin } from "../lib/pinsStore";
import { PhoneFrame } from "./PhoneFrame";

export interface ScreenNodeData extends Record<string, unknown> {
  screen: ScreenDef;
  platform: ViewPlatform;
  pins: CommentPin[];
  activePinId: string | null;
  dimmed: boolean;
  selectedScreen: boolean;
  pinMode: boolean;
  isTouchDevice: boolean;
  onInspect: (screenId: string, preferredPlatform?: Platform) => void;
  onSelectPin: (pin: CommentPin) => void;
  onQuickPlacePin: (screenId: string, coords: { x: number; y: number; platform: Platform }) => void;
}

export type ScreenFlowNode = Node<ScreenNodeData, "screen">;

export const ScreenNode = memo(function ScreenNode({ data }: NodeProps<ScreenFlowNode>) {
  const {
    screen,
    platform,
    pins,
    activePinId,
    dimmed,
    selectedScreen,
    pinMode,
    isTouchDevice,
    onInspect,
    onSelectPin,
    onQuickPlacePin,
  } = data;
  const [hovered, setHovered] = useState(false);
  const journey = JOURNEY_MAP.get(screen.journey);
  const openCount = pins.filter((p) => !p.resolved).length;
  const both = platform === "both";

  const iosPins = pins.filter((p) => p.platform === "ios");
  const androidPins = pins.filter((p) => p.platform === "android");

  return (
    <div
      onMouseEnter={isTouchDevice ? undefined : () => setHovered(true)}
      onMouseLeave={isTouchDevice ? undefined : () => setHovered(false)}
      onClick={() => onInspect(screen.id)}
      className={[
        "flow-node-card group rounded-2xl border bg-white p-2.5 sm:shadow-sm",
        both ? "w-[348px]" : "w-[224px]",
        selectedScreen
          ? "border-slate-900 ring-2 ring-amber-500/40"
          : "border-slate-200/90 hover:border-slate-300",
        dimmed ? "opacity-25 hover:opacity-80" : "opacity-100",
      ].join(" ")}
    >
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400" />
      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-900" />

      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: journey?.color ?? "#0F172A" }}
            />
            <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {journey?.shortName}
            </span>
          </div>
          <h3 className="truncate text-[13px] font-bold text-slate-900">{screen.title}</h3>
        </div>
        {openCount > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
            <MessageSquare className="h-2.5 w-2.5" />
            {openCount}
          </span>
        )}
      </div>

      {both ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="min-w-0">
            <div className="mb-1 text-center text-[10px] font-semibold text-slate-500">iPhone</div>
            <PhoneFrame
              screenId={screen.id}
              platform="ios"
              title={screen.title}
              hasVideo={screen.hasVideo}
              videoFile={screen.videoFile}
              playMotion={!isTouchDevice && hovered}
              pins={iosPins}
              activePinId={activePinId}
              pinMode={pinMode}
              compact
              onSelectPin={onSelectPin}
              onPlacePin={(coords) => onQuickPlacePin(screen.id, coords)}
              onClickScreen={() => onInspect(screen.id, "ios")}
            />
          </div>
          <div className="min-w-0">
            <div className="mb-1 text-center text-[10px] font-semibold text-slate-500">Android</div>
            <PhoneFrame
              screenId={screen.id}
              platform="android"
              title={screen.title}
              hasVideo={screen.hasVideo}
              videoFile={screen.videoFile}
              playMotion={!isTouchDevice && hovered}
              pins={androidPins}
              activePinId={activePinId}
              pinMode={pinMode}
              compact
              onSelectPin={onSelectPin}
              onPlacePin={(coords) => onQuickPlacePin(screen.id, coords)}
              onClickScreen={() => onInspect(screen.id, "android")}
            />
          </div>
        </div>
      ) : (
        <PhoneFrame
          screenId={screen.id}
          platform={platform}
          title={screen.title}
          hasVideo={screen.hasVideo}
          videoFile={screen.videoFile}
          playMotion={!isTouchDevice && hovered}
          pins={platform === "ios" ? iosPins : androidPins}
          activePinId={activePinId}
          pinMode={pinMode}
          compact
          onSelectPin={onSelectPin}
          onPlacePin={(coords) => onQuickPlacePin(screen.id, coords)}
          onClickScreen={() => onInspect(screen.id, platform)}
        />
      )}
    </div>
  );
});
