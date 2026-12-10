import { useEffect, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  FLOW_EDGES,
  JOURNEY_MAP,
  SCREENS,
  type JourneyId,
  type Platform,
  type ViewPlatform,
} from "../data/flows";
import type { CommentPin } from "../lib/pinsStore";
import { layoutGraph, NODE_HEIGHT, NODE_HEIGHT_BOTH, NODE_WIDTH, NODE_WIDTH_BOTH } from "../lib/layout";
import { ScreenNode, type ScreenNodeData } from "./ScreenNode";

const nodeTypes = { screen: ScreenNode };

function useIsCompactViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isMobile;
}

interface FlowCanvasProps {
  activeJourney: JourneyId | "all";
  platform: ViewPlatform;
  pins: CommentPin[];
  activeScreenId: string | null;
  activePinId: string | null;
  pinMode: boolean;
  focusRequest: { screenId: string; nonce: number } | null;
  onInspect: (screenId: string, preferredPlatform?: Platform) => void;
  onSelectPin: (pin: CommentPin) => void;
  onQuickPlacePin: (screenId: string, coords: { x: number; y: number; platform: Platform }) => void;
}

function FlowCanvasInner(props: FlowCanvasProps) {
  const {
    activeJourney,
    platform,
    pins,
    activeScreenId,
    activePinId,
    pinMode,
    focusRequest,
    onInspect,
    onSelectPin,
    onQuickPlacePin,
  } = props;

  const { fitView, setCenter, getNode } = useReactFlow();
  const [positions, setPositions] = useState<Map<string, { x: number; y: number }>>(new Map());
  const isMobile = useIsCompactViewport();
  const both = platform === "both";

  const activeStepSet = useMemo(() => {
    if (activeJourney === "all") return null;
    const j = JOURNEY_MAP.get(activeJourney);
    return new Set(j?.steps ?? []);
  }, [activeJourney]);

  useEffect(() => {
    let cancelled = false;
    const rawNodes: Node[] = SCREENS.map((s) => ({
      id: s.id,
      type: "screen",
      position: { x: 0, y: 0 },
      data: {},
    }));
    const rawEdges: Edge[] = FLOW_EDGES.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
    }));
    void layoutGraph(rawNodes, rawEdges, both).then(({ nodes }) => {
      if (cancelled) return;
      const next = new Map<string, { x: number; y: number }>();
      for (const n of nodes) next.set(n.id, n.position);
      setPositions(next);
      requestAnimationFrame(() => {
        void fitView({ padding: isMobile ? 0.08 : 0.14, duration: isMobile ? 0 : 450 });
      });
    });
    return () => {
      cancelled = true;
    };
  }, [both, fitView, isMobile]);

  useEffect(() => {
    if (positions.size === 0) return;
    if (activeJourney === "all") {
      void fitView({ padding: isMobile ? 0.08 : 0.14, duration: isMobile ? 200 : 500 });
      return;
    }
    const j = JOURNEY_MAP.get(activeJourney);
    if (!j) return;
    void fitView({
      nodes: j.steps.map((id) => ({ id })),
      padding: isMobile ? 0.14 : 0.22,
      duration: isMobile ? 250 : 550,
    });
  }, [activeJourney, positions, fitView, isMobile]);

  useEffect(() => {
    if (!focusRequest || positions.size === 0) return;
    const node = getNode(focusRequest.screenId);
    const pos = node?.position ?? positions.get(focusRequest.screenId);
    if (!pos) return;
    const w = both ? NODE_WIDTH_BOTH : NODE_WIDTH;
    const h = both ? NODE_HEIGHT_BOTH : NODE_HEIGHT;
    void setCenter(pos.x + w / 2, pos.y + h / 2, { zoom: isMobile ? 0.78 : 0.92, duration: isMobile ? 250 : 550 });
  }, [focusRequest, positions, both, getNode, setCenter, isMobile]);

  const pinsByScreen = useMemo(() => {
    const map = new Map<string, CommentPin[]>();
    for (const pin of pins) {
      const list = map.get(pin.screenId) ?? [];
      list.push(pin);
      map.set(pin.screenId, list);
    }
    return map;
  }, [pins]);

  const nodes = useMemo<Node<ScreenNodeData>[]>(
    () =>
      SCREENS.map((screen) => ({
        id: screen.id,
        type: "screen",
        position: positions.get(screen.id) ?? { x: 0, y: 0 },
        data: {
          screen,
          platform,
          pins: pinsByScreen.get(screen.id) ?? [],
          activePinId,
          dimmed: activeStepSet !== null && !activeStepSet.has(screen.id),
          selectedScreen: screen.id === activeScreenId,
          pinMode,
          isTouchDevice: isMobile,
          onInspect,
          onSelectPin,
          onQuickPlacePin,
        },
      })),
    [
      positions,
      platform,
      pinsByScreen,
      activePinId,
      activeStepSet,
      activeScreenId,
      pinMode,
      isMobile,
      onInspect,
      onSelectPin,
      onQuickPlacePin,
    ],
  );

  const edges = useMemo<Edge[]>(
    () =>
      FLOW_EDGES.map((edge) => {
        const journey = JOURNEY_MAP.get(edge.journey);
        const isHighlighted = activeJourney === "all" || edge.journey === activeJourney;
        const stroke = isHighlighted ? (journey?.color ?? "#0F172A") : "#CBD5E1";
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.label,
          type: "smoothstep",
          animated: !isMobile && isHighlighted && activeJourney !== "all",
          style: {
            stroke,
            strokeWidth: isHighlighted ? 2.4 : 1.4,
            strokeDasharray: edge.dashed ? "6 4" : undefined,
            opacity: isHighlighted ? 0.95 : 0.25,
          },
          labelStyle: {
            fontSize: 11,
            fontWeight: 600,
            fill: isHighlighted ? "#0F172A" : "#94A3B8",
            opacity: isHighlighted ? 1 : 0.35,
          },
          labelBgStyle: {
            fill: "#FFFFFF",
            fillOpacity: isHighlighted ? 0.94 : 0.6,
          },
          labelBgPadding: [6, 3] as [number, number],
          labelBgBorderRadius: 6,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: stroke,
            width: 16,
            height: 16,
          },
        };
      }),
    [activeJourney, isMobile],
  );

  return (
    <div className="relative h-full w-full overflow-hidden touch-none bg-slate-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        minZoom={0.18}
        maxZoom={1.7}
        proOptions={{ hideAttribution: true }}
        onlyRenderVisibleElements
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        selectNodesOnDrag={false}
        fitView
      >
        {!isMobile && <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="#CBD5E1" />}
        <Controls
          position="bottom-left"
          showInteractive={false}
          className="!rounded-xl !border-slate-200 !bg-white !shadow-md"
        />
        {!isMobile && (
          <MiniMap
            pannable
            zoomable
            nodeColor={(n) => {
              const d = n.data as ScreenNodeData;
              if (d.dimmed) return "#E2E8F0";
              return JOURNEY_MAP.get(d.screen.journey)?.color ?? "#0F172A";
            }}
            className="!rounded-xl !border !border-slate-200 !bg-white/95 !shadow-md"
          />
        )}
      </ReactFlow>

      <div className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-4 py-1.5 text-xs text-slate-600 shadow-sm backdrop-blur sm:flex">
        <span>Click any screen to inspect or drop a demo comment pin</span>
      </div>
    </div>
  );
}

export function FlowCanvas(props: FlowCanvasProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
