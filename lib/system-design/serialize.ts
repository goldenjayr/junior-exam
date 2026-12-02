import type { DesignEdge, DesignGraph, DesignNode, EdgeKind } from "./types.ts";

/** React Flow–compatible shapes without importing RF in pure lib tests. */
export type RfNodeLike = {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: {
    componentId: string;
    label?: string;
    why?: string;
    levelLabel?: string;
  };
};

export type RfEdgeLike = {
  id: string;
  source: string;
  target: string;
  data?: { kind?: EdgeKind };
  animated?: boolean;
  style?: { strokeDasharray?: string };
};

export function toDesignGraph(
  nodes: RfNodeLike[],
  edges: RfEdgeLike[]
): DesignGraph {
  return {
    nodes: nodes.map(
      (n): DesignNode => ({
        id: n.id,
        componentId: n.data.componentId,
        position: n.position,
        label: n.data.label,
      })
    ),
    edges: edges.map(
      (e): DesignEdge => ({
        id: e.id,
        source: e.source,
        target: e.target,
        kind: e.data?.kind ?? (e.style?.strokeDasharray ? "observe" : "request"),
      })
    ),
  };
}

export function fromDesignGraph(
  graph: DesignGraph,
  annotate?: {
    whyFor: (componentId: string) => string;
    levelLabel?: string;
  }
): {
  nodes: RfNodeLike[];
  edges: RfEdgeLike[];
} {
  return {
    nodes: graph.nodes.map((n) => ({
      id: n.id,
      type: "architecture",
      position: n.position,
      data: {
        componentId: n.componentId,
        label: n.label,
        why: annotate ? annotate.whyFor(n.componentId) : undefined,
        levelLabel: annotate?.levelLabel,
      },
    })),
    edges: graph.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      data: { kind: e.kind },
      animated: e.kind === "async",
      style:
        e.kind === "observe" || e.kind === "async"
          ? { strokeDasharray: "6 4" }
          : undefined,
    })),
  };
}

export const DRAFT_PREFIX = "sd-draft:";

export function draftKey(challengeId: string): string {
  return `${DRAFT_PREFIX}${challengeId}`;
}

const EDGE_KINDS: readonly EdgeKind[] = ["request", "async", "data", "observe"];

/** Drop anything malformed so a corrupted or hand-edited draft can't crash the canvas. */
export function sanitizeGraph(raw: unknown): DesignGraph | null {
  if (!raw || typeof raw !== "object") return null;
  const { nodes, edges } = raw as { nodes?: unknown; edges?: unknown };
  if (!Array.isArray(nodes) || !Array.isArray(edges)) return null;
  const isNum = (v: unknown) => typeof v === "number" && Number.isFinite(v);
  const cleanNodes: DesignNode[] = nodes
    .filter(
      (n): n is DesignNode =>
        !!n &&
        typeof n.id === "string" &&
        typeof n.componentId === "string" &&
        !!n.position &&
        isNum(n.position.x) &&
        isNum(n.position.y)
    )
    .map((n) => ({
      id: n.id,
      componentId: n.componentId,
      position: { x: n.position.x, y: n.position.y },
      ...(typeof n.label === "string" ? { label: n.label } : {}),
    }));
  const ids = new Set(cleanNodes.map((n) => n.id));
  const cleanEdges: DesignEdge[] = edges
    .filter(
      (e): e is DesignEdge =>
        !!e &&
        typeof e.id === "string" &&
        ids.has(e.source) &&
        ids.has(e.target) &&
        e.source !== e.target
    )
    .map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      kind: EDGE_KINDS.includes(e.kind) ? e.kind : "request",
    }));
  return { nodes: cleanNodes, edges: cleanEdges };
}

export function loadDraft(challengeId: string): DesignGraph | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(draftKey(challengeId));
    return raw ? sanitizeGraph(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveDraft(challengeId: string, graph: DesignGraph): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(draftKey(challengeId), JSON.stringify(graph));
  } catch {}
}

export function clearDraft(challengeId: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(draftKey(challengeId));
  } catch {}
}
