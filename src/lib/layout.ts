import ELK from "elkjs/lib/elk.bundled.js";
import type { Edge, Node } from "@xyflow/react";

const elk = new ELK();

export const NODE_WIDTH = 224;
export const NODE_WIDTH_BOTH = 348;
export const NODE_HEIGHT = 424;
export const NODE_HEIGHT_BOTH = 368;

export async function layoutGraph(
  nodes: Node[],
  edges: Edge[],
  bothPlatforms: boolean,
): Promise<{ nodes: Node[]; edges: Edge[] }> {
  const width = bothPlatforms ? NODE_WIDTH_BOTH : NODE_WIDTH;
  const height = bothPlatforms ? NODE_HEIGHT_BOTH : NODE_HEIGHT;
  const graph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.spacing.nodeNode": "56",
      "elk.layered.spacing.nodeNodeBetweenLayers": "130",
      "elk.layered.spacing.edgeNodeBetweenLayers": "44",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
    },
    children: nodes.map((n) => ({ id: n.id, width, height })),
    edges: edges.map((e) => ({ id: e.id, sources: [e.source], targets: [e.target] })),
  };

  const laidOut = await elk.layout(graph);
  const posById = new Map<string, { x: number; y: number }>();
  for (const child of laidOut.children ?? []) {
    posById.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }

  return {
    nodes: nodes.map((n) => ({
      ...n,
      position: posById.get(n.id) ?? { x: 0, y: 0 },
    })),
    edges,
  };
}
