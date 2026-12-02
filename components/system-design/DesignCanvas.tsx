"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type RefObject,
} from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MarkerType,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  ConnectionMode,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { getComponent } from "@/lib/system-design/components";
import type { DesignGraph, EdgeKind } from "@/lib/system-design/types";
import { fromDesignGraph, toDesignGraph } from "@/lib/system-design/serialize";
import ArchitectureNode, { type ArchitectureNodeType } from "./ArchitectureNode";

const nodeTypes = { architecture: ArchitectureNode };

export const EDGE_KINDS: { kind: EdgeKind; label: string; color: string; help: string }[] = [
  { kind: "request", label: "Request", color: "#38bdf8", help: "Synchronous call (HTTP/RPC) — caller waits" },
  { kind: "async", label: "Async", color: "#f59e0b", help: "Fire-and-forget via a queue or event" },
  { kind: "data", label: "Data", color: "#10b981", help: "Reads/writes to a cache, database, or storage" },
  { kind: "observe", label: "Observe", color: "#a78bfa", help: "Metrics, logs, traces" },
];
const colorOf = (kind: EdgeKind) => EDGE_KINDS.find((k) => k.kind === kind)?.color ?? "#38bdf8";

/** Visual props for an edge of a given kind — arrowhead shows direction, which the validator cares about. */
function styled(edge: Edge, kind: EdgeKind): Edge {
  const color = colorOf(kind);
  return {
    ...edge,
    data: { ...edge.data, kind },
    animated: kind === "async",
    markerEnd: { type: MarkerType.ArrowClosed, color, width: 18, height: 18 },
    style: {
      stroke: color,
      strokeWidth: 2,
      strokeDasharray: kind === "async" || kind === "observe" ? "6 4" : undefined,
    },
  };
}

type Snapshot = { nodes: Node[]; edges: Edge[] };
const HISTORY_LIMIT = 50;

export type CanvasAddFn = (componentId: string) => void;

function CanvasInner({
  seed,
  frozen,
  onGraphChange,
  onClear,
  nodeAnnotate,
  addRef,
}: {
  seed: DesignGraph;
  frozen: boolean;
  onGraphChange: (graph: DesignGraph) => void;
  onClear: () => void;
  nodeAnnotate?: { whyFor: (componentId: string) => string; levelLabel?: string } | null;
  addRef: RefObject<CanvasAddFn | null>;
}) {
  const [boot] = useState(() => {
    const g = fromDesignGraph(seed, nodeAnnotate ?? undefined);
    return {
      nodes: g.nodes as Node[],
      edges: (g.edges as Edge[]).map((e) => styled(e, (e.data?.kind as EdgeKind) ?? "request")),
    };
  });
  const [nodes, setNodes, onNodesChange] = useNodesState(boot.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(boot.edges);
  const { screenToFlowPosition, fitView, getNodes, getEdges } = useReactFlow();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<EdgeKind>("request");
  const [selection, setSelection] = useState({ nodes: 0, edges: 0 });
  const past = useRef<Snapshot[]>([]);
  const future = useRef<Snapshot[]>([]);
  // Mirror stack sizes into state so the Undo/Redo buttons re-render (refs are not render data).
  const [hist, setHist] = useState({ past: 0, future: 0 });
  const syncHist = () => setHist({ past: past.current.length, future: future.current.length });

  useEffect(() => {
    onGraphChange(toDesignGraph(nodes as never, edges as never));
  }, [nodes, edges, onGraphChange]);

  /** Call before any user mutation so it can be undone. */
  const checkpoint = useCallback(() => {
    past.current = [...past.current.slice(-(HISTORY_LIMIT - 1)), { nodes: getNodes(), edges: getEdges() }];
    future.current = [];
    syncHist();
  }, [getEdges, getNodes]);

  const restore = useCallback(
    (from: RefObject<Snapshot[]>, to: RefObject<Snapshot[]>) => {
      const snap = from.current.pop();
      if (!snap) return;
      to.current.push({ nodes: getNodes(), edges: getEdges() });
      setNodes(snap.nodes);
      setEdges(snap.edges);
      syncHist();
    },
    [getEdges, getNodes, setEdges, setNodes]
  );
  const undo = useCallback(() => restore(past, future), [restore]);
  const redo = useCallback(() => restore(future, past), [restore]);

  const isValidConnection = useCallback(
    (c: Connection | Edge) =>
      c.source !== c.target &&
      !getEdges().some((e) => e.source === c.source && e.target === c.target),
    [getEdges]
  );

  const connect = useCallback(
    (source: string, target: string) => {
      setEdges((eds) => [...eds, styled({ id: `e-${source}-${target}-${Date.now()}`, source, target }, kind)]);
    },
    [kind, setEdges]
  );

  const onConnect = useCallback(
    (c: Connection) => {
      if (frozen || !c.source || !c.target) return;
      checkpoint();
      connect(c.source, c.target);
    },
    [checkpoint, connect, frozen]
  );

  const placeNode = useCallback(
    (componentId: string, position: { x: number; y: number }, linkFrom?: string) => {
      const id = `${componentId}-${Date.now()}`;
      const node: ArchitectureNodeType = { id, type: "architecture", position, data: { componentId }, selected: true };
      checkpoint();
      setNodes((nds) => [...nds.map((n) => ({ ...n, selected: false })), node]);
      setEdges((eds) => eds.map((e) => ({ ...e, selected: false })));
      if (linkFrom) connect(linkFrom, id);
      // Keep the whole design (including the new node) in view.
      requestAnimationFrame(() => fitView({ padding: 0.25, maxZoom: 1.2, duration: 250 }));
    },
    [checkpoint, connect, fitView, setEdges, setNodes]
  );

  // Click-to-add (palette button / keyboard / touch). If one node is selected, the new node
  // is placed to its right and connected from it — build a request path by clicking.
  useEffect(() => {
    addRef.current = (componentId) => {
      if (frozen || !getComponent(componentId)) return;
      const selected = getNodes().filter((n) => n.selected);
      const from = selected.length === 1 ? selected[0] : undefined;
      let position: { x: number; y: number };
      if (from) {
        const siblings = getEdges().filter((e) => e.source === from.id).length;
        position = { x: from.position.x + 220, y: from.position.y + siblings * 90 };
      } else {
        const r = wrapRef.current?.getBoundingClientRect();
        const center = screenToFlowPosition({
          x: (r?.left ?? 0) + (r?.width ?? 600) / 2,
          y: (r?.top ?? 0) + (r?.height ?? 400) / 2,
        });
        const offset = (getNodes().length % 6) * 24;
        position = { x: center.x - 78 + offset, y: center.y - 24 + offset };
      }
      placeNode(componentId, position, from?.id);
    };
    return () => {
      addRef.current = null;
    };
  }, [addRef, frozen, getEdges, getNodes, placeNode, screenToFlowPosition]);

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      if (frozen) return;
      const componentId = e.dataTransfer.getData("application/reactflow");
      if (!componentId || !getComponent(componentId)) return;
      placeNode(componentId, screenToFlowPosition({ x: e.clientX - 78, y: e.clientY - 24 }));
    },
    [frozen, placeNode, screenToFlowPosition]
  );

  // Stable handler + bail-out when counts are unchanged; a fresh object every call loops React Flow.
  const onSelectionChange = useCallback(({ nodes: n, edges: e }: { nodes: Node[]; edges: Edge[] }) => {
    setSelection((prev) =>
      prev.nodes === n.length && prev.edges === e.length ? prev : { nodes: n.length, edges: e.length }
    );
  }, []);

  const deleteSelected = useCallback(() => {
    const ns = getNodes().filter((n) => n.selected).map((n) => n.id);
    const es = getEdges().filter((e) => e.selected).map((e) => e.id);
    if (!ns.length && !es.length) return;
    checkpoint();
    const gone = new Set(ns);
    setNodes((nds) => nds.filter((n) => !gone.has(n.id)));
    setEdges((eds) => eds.filter((e) => !es.includes(e.id) && !gone.has(e.source) && !gone.has(e.target)));
  }, [checkpoint, getEdges, getNodes, setEdges, setNodes]);

  /** Picking a connection type sets it for new edges AND re-types any selected edges. */
  const chooseKind = useCallback(
    (k: EdgeKind) => {
      setKind(k);
      if (!getEdges().some((e) => e.selected)) return;
      checkpoint();
      setEdges((eds) => eds.map((e) => (e.selected ? styled(e, k) : e)));
    },
    [checkpoint, getEdges, setEdges]
  );

  const reverseSelected = useCallback(() => {
    const sel = getEdges().filter((e) => e.selected);
    if (!sel.length) return;
    checkpoint();
    setEdges((eds) =>
      eds.map((e) =>
        e.selected && !eds.some((o) => o.source === e.target && o.target === e.source)
          ? { ...e, source: e.target, target: e.source }
          : e
      )
    );
  }, [checkpoint, getEdges, setEdges]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (frozen) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
        return;
      }
      if (e.key === "Escape") {
        setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
        setEdges((eds) => eds.map((ed) => ({ ...ed, selected: false })));
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteSelected, frozen, redo, setEdges, setNodes, undo]);

  const btn =
    "rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40";
  const hasSel = selection.nodes + selection.edges > 0;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-2">
        <button type="button" className={btn} disabled={frozen || !hist.past} onClick={undo} title="Undo (⌘/Ctrl+Z)">
          ↶ Undo
        </button>
        <button type="button" className={btn} disabled={frozen || !hist.future} onClick={redo} title="Redo (⇧⌘Z / Ctrl+Y)">
          ↷ Redo
        </button>
        <button type="button" className={btn} disabled={frozen || !hasSel} onClick={deleteSelected} title="Delete selected (Del)">
          Delete{hasSel ? ` (${selection.nodes + selection.edges})` : ""}
        </button>
        {selection.edges > 0 && (
          <button type="button" className={btn} disabled={frozen} onClick={reverseSelected} title="Flip arrow direction">
            ⇄ Reverse
          </button>
        )}
        <button type="button" className={btn} disabled={frozen} onClick={onClear}>
          Clear
        </button>
        <div
          role="radiogroup"
          aria-label={selection.edges ? "Type of selected connections" : "Type for new connections"}
          className="ml-auto flex flex-wrap items-center gap-1"
        >
          <span className="mr-1 text-[11px] text-muted">{selection.edges ? "Set selected:" : "Connect as:"}</span>
          {EDGE_KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              role="radio"
              aria-checked={kind === k.kind}
              title={k.help}
              disabled={frozen}
              onClick={() => chooseKind(k.kind)}
              className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                kind === k.kind ? "border-foreground/40 bg-hover" : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              <span className="h-0.5 w-3 rounded" style={{ background: k.color }} aria-hidden />
              {k.label}
            </button>
          ))}
        </div>
      </div>
      <div ref={wrapRef} className="relative min-h-0 flex-1">
        {nodes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center p-6">
            <div className="max-w-xs rounded-xl border border-dashed border-border bg-card/85 px-4 py-3 text-sm text-muted backdrop-blur">
              <p className="font-semibold text-foreground">Start with the client</p>
              <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-xs">
                <li>Click or drag a component from the bank.</li>
                <li>With a node selected, click the next component to add it already connected.</li>
                <li>Or drag from a node&apos;s right dot to another node&apos;s left dot.</li>
              </ol>
            </div>
          </div>
        )}
        {nodeAnnotate && (
          <p className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            Click ? on a node to see why it&apos;s in this answer
          </p>
        )}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={frozen ? undefined : onNodesChange}
          onEdgesChange={frozen ? undefined : onEdgesChange}
          onConnect={onConnect}
          isValidConnection={isValidConnection}
          onNodeDragStart={checkpoint}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onSelectionChange={onSelectionChange}
          nodeTypes={nodeTypes}
          deleteKeyCode={null}
          fitView
          minZoom={0.2}
          fitViewOptions={{ padding: 0.2, maxZoom: 1.2 }}
          nodesDraggable={!frozen}
          nodesConnectable={!frozen}
          elementsSelectable={!frozen}
          connectionMode={ConnectionMode.Strict}
          connectionLineStyle={{ stroke: colorOf(kind), strokeWidth: 2 }}
          onInit={() => fitView({ padding: 0.2, maxZoom: 1.2 })}
          proOptions={{ hideAttribution: true }}
          className="bg-[radial-gradient(ellipse_at_top,_var(--card-muted)_0%,_var(--background)_55%)]"
        >
          <Background gap={18} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

export default function DesignCanvas({
  canvasKey,
  ...props
}: {
  canvasKey: number;
  seed: DesignGraph;
  frozen: boolean;
  onGraphChange: (graph: DesignGraph) => void;
  onClear: () => void;
  nodeAnnotate?: { whyFor: (componentId: string) => string; levelLabel?: string } | null;
  addRef: RefObject<CanvasAddFn | null>;
}) {
  return (
    <ReactFlowProvider key={canvasKey}>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
