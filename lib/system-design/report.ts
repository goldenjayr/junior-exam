import { getComponent } from "./components.ts";
import type { Challenge, DesignGraph, ValidationResult } from "./types.ts";

const label = (graph: DesignGraph, id: string) => {
  const n = graph.nodes.find((x) => x.id === id);
  return n ? (n.label ?? getComponent(n.componentId)?.label ?? n.componentId) : id;
};

/** Plain-text architecture: components + "A → B (kind)" lines. Readable by humans and LLMs. */
export function designToText(graph: DesignGraph): string {
  if (!graph.nodes.length) return "(empty design)";
  const counts = new Map<string, number>();
  for (const n of graph.nodes) {
    const l = label(graph, n.id);
    counts.set(l, (counts.get(l) ?? 0) + 1);
  }
  const components = [...counts].map(([l, c]) => (c > 1 ? `${l} ×${c}` : l));
  const edges = graph.edges.map((e) => `- ${label(graph, e.source)} → ${label(graph, e.target)} (${e.kind})`);
  return [
    `Components: ${components.join(", ")}`,
    "Connections:",
    ...(edges.length ? edges : ["- (none)"]),
  ].join("\n");
}

export function markdownReport(challenge: Challenge, graph: DesignGraph, v: ValidationResult): string {
  return [
    `# ${challenge.title}`,
    `Hard requirements: ${v.hardPassed}/${v.hardTotal} · Soft score: ${v.softScore}`,
    "",
    "## Requirements",
    ...v.hard.map((h) => `- [${h.passed ? "x" : " "}] ${h.label}${h.detail ? ` — ${h.detail}` : ""}`),
    "",
    "## Quality dimensions",
    ...v.dimensions.map((d) => `- ${d.dimension}: ${Math.round(d.score * 100)}%`),
    ...(v.bottlenecks.length ? ["", "## Bottlenecks", ...v.bottlenecks.map((b) => `- ${b}`)] : []),
    "",
    "## Design",
    designToText(graph),
  ].join("\n");
}

/**
 * A prompt the learner pastes into any LLM to get a senior-architect review of their design —
 * the agentic-era loop: you design, an AI critiques, you decide.
 */
export function aiReviewPrompt(challenge: Challenge, graph: DesignGraph, v: ValidationResult): string {
  const s = challenge.scale;
  const failed = v.hard.filter((h) => !h.passed).map((h) => `- ${h.label}${h.detail ? ` (${h.detail})` : ""}`);
  return `You are a senior software architect reviewing a system design exercise. Be direct and specific.

<challenge>
${challenge.title}: ${challenge.objective}
Scale: users ${s.users}; traffic ${s.traffic}; read-heavy ${s.readHeavy}; write-heavy ${s.writeHeavy}; durability ${s.durability}.
</challenge>

<my_design>
${designToText(graph)}
</my_design>

<automated_check>
Hard requirements passed: ${v.hardPassed}/${v.hardTotal}. Soft score: ${v.softScore}/100.
${failed.length ? `Failing:\n${failed.join("\n")}` : "All hard requirements pass."}
</automated_check>

Review my design:
1. Walk one read request and one write request through it. Where does each one break or slow down at this scale?
2. Name the single biggest bottleneck and the single biggest single point of failure.
3. Give rough capacity numbers (requests/sec, storage per year) and say which component hits its limit first.
4. Point out any arrows that go the wrong direction or connections that are missing.
5. Suggest the 3 highest-leverage changes, each with its trade-off (what it costs or makes harder).
6. Ask me one question an interviewer would ask about this design.
Don't redesign it from scratch. Critique what I built.`;
}
