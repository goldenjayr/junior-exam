// Pure validation + HTML rendering for app/api/submit. Everything a client
// sends is untrusted: strings are escaped, numbers coerced, sizes capped.
import { runValidation } from "./system-design/validate.ts";
import { getChallenge } from "./system-design/challenges/index.ts";
import { getComponent } from "./system-design/components.ts";
import type { DesignGraph, EdgeKind } from "./system-design/types.ts";
import { getQuizById } from "./quiz/index.ts";
import { domainLabels, levelLabels, levels, questionTags, type Domain, type Level } from "./tags.ts";

export const MAX_BODY_BYTES = 1_000_000;
export const MAX_RESULTS = 300;
export const MAX_CODE_CHARS = 20_000;
export const MAX_GRAPH_NODES = 200;
export const MAX_GRAPH_EDGES = 400;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const str = (v: unknown, max = 500): string =>
  typeof v === "string" ? v.slice(0, max) : "";
const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const optNum = (v: unknown): number | undefined =>
  v == null ? undefined : num(v);

type Meta = {
  timedOut: boolean;
  timeLimitSeconds?: number;
  timeUsedSeconds?: number;
  cheatUsed: boolean;
  mode: "assessment" | "practice";
};

function timerMetaHtml(m: Meta): string {
  if (!m.timeLimitSeconds && !m.timedOut) return "";
  const parts: string[] = [];
  if (m.timeLimitSeconds) parts.push(`limit ${Math.round(m.timeLimitSeconds / 60)} min`);
  if (m.timeUsedSeconds != null) parts.push(`used ${Math.round(m.timeUsedSeconds / 60)} min`);
  if (m.timedOut) parts.push("timed out");
  return `<p><em>Time attack: ${esc(parts.join(" · "))}</em></p>`;
}

function cheatHtml(m: Meta): string {
  return m.cheatUsed
    ? `<p style="color:#b91c1c;font-weight:bold">⚠️ Answer reveal (cheat mode) was enabled for this session.</p>`
    : "";
}

function examHtml(name: string, m: Meta, results: Obj[]) {
  const solved = results.filter((r) => r.status === "passed").length;
  return `
    <h2>${esc(name)} — JavaScript Assessment</h2>
    <p><strong>${solved}/${results.length}</strong> problems solved · ${new Date().toDateString()}</p>
    ${cheatHtml(m)}${timerMetaHtml(m)}
    ${results
      .map((r) => {
        const eff = r.efficiency === "ok" ? " · Efficiency: ok" : r.efficiency === "slow" ? " · Efficiency: needs work" : "";
        const error = str(r.error, 2000);
        return `
      <h3>${esc(str(r.title, 200))} (${esc(str(r.difficulty, 20))}) — ${
          r.status === "passed" ? "✅" : "❌"
        } ${num(r.passed)}/${num(r.total)} tests${eff}</h3>
      ${error ? `<p style="color:#b91c1c">Error: ${esc(error)}</p>` : ""}
      <pre style="background:#f1f5f9;padding:12px;border-radius:8px;font-size:12px">${esc(
        str(r.code, MAX_CODE_CHARS)
      )}</pre>`;
      })
      .join("")}`;
}

type Tally = { correct: number; total: number };
const bump = (t: Tally | undefined, ok: boolean): Tally => ({
  correct: (t?.correct ?? 0) + (ok ? 1 : 0),
  total: (t?.total ?? 0) + 1,
});

/**
 * Per-domain and per-level scores. Domain and level come from the question id on the
 * server, never from fields the browser sends. Correctness is still client-reported.
 */
export function skillsProfileHtml(results: Obj[]): string {
  const byDomain = new Map<Domain, Tally>();
  const byLevel = new Map<Level, Tally>();
  for (const r of results) {
    const q = typeof r.id === "number" ? getQuizById(r.id) : undefined;
    if (!q) continue;
    const ok = r.correct === true;
    const t = questionTags(q);
    for (const d of t.domains) byDomain.set(d, bump(byDomain.get(d), ok));
    byLevel.set(t.level, bump(byLevel.get(t.level), ok));
  }
  if (!byDomain.size) return "";
  const pct = (t: Tally) => `${t.correct}/${t.total} (${Math.round((t.correct / t.total) * 100)}%)`;
  const rows = [...byDomain]
    .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total || b[1].total - a[1].total)
    .map(([d, t]) => `<tr><td style="padding:2px 12px 2px 0">${esc(domainLabels[d])}</td><td>${pct(t)}</td></tr>`)
    .join("");
  const lv = levels
    .filter((l) => byLevel.has(l))
    .map((l) => `${esc(levelLabels[l])} ${pct(byLevel.get(l)!)}`)
    .join(" · ");
  return `
    <h3>Skills profile</h3>
    <p style="color:#64748b;font-size:13px;margin:0 0 6px">Weakest first. Domains and levels come from the question bank; correctness is as reported by the browser.</p>
    <table style="font-size:14px;border-collapse:collapse">${rows}</table>
    <p style="font-size:14px"><strong>By level:</strong> ${lv}</p>`;
}

function quizHtml(name: string, m: Meta, results: Obj[]) {
  const correct = results.filter((r) => r.correct === true).length;
  return `
    <h2>${esc(name)} — Knowledge Quiz</h2>
    <p><strong>${correct}/${results.length}</strong> correct · mode: ${esc(m.mode)} · ${new Date().toDateString()}</p>
    ${cheatHtml(m)}${timerMetaHtml(m)}
    ${skillsProfileHtml(results)}
    ${results
      .map((r, i) => {
        const prompt = str(r.prompt, 2000);
        const explanation = str(r.explanation, 2000);
        return `
      <h3>${i + 1}. ${r.correct === true ? "✅" : "❌"} ${esc(prompt.slice(0, 120))}${
          prompt.length > 120 ? "…" : ""
        }</h3>
      <p style="color:#64748b;font-size:13px">${esc(str(r.topic, 100))} · ${esc(
          str(r.difficulty, 20)
        )} · ${esc(str(r.type, 20))}</p>
      <p>Answer: <code>${esc(str(r.answer, 2000))}</code></p>
      ${explanation ? `<p style="color:#475569">${esc(explanation)}</p>` : ""}`;
      })
      .join("")}`;
}

const EDGE_KINDS = new Set<EdgeKind>(["request", "async", "data", "observe"]);

/** Returns a well-formed DesignGraph, or null if absent/malformed/oversized. */
export function parseGraph(v: unknown): DesignGraph | null {
  if (!isObj(v) || !Array.isArray(v.nodes) || !Array.isArray(v.edges)) return null;
  if (v.nodes.length > MAX_GRAPH_NODES || v.edges.length > MAX_GRAPH_EDGES) return null;
  const nodes: DesignGraph["nodes"] = [];
  for (const n of v.nodes) {
    if (!isObj(n) || typeof n.id !== "string" || typeof n.componentId !== "string") return null;
    const p = isObj(n.position) ? n.position : {};
    nodes.push({
      id: n.id.slice(0, 100),
      componentId: n.componentId.slice(0, 100),
      position: { x: num(p.x), y: num(p.y) },
      ...(typeof n.label === "string" ? { label: n.label.slice(0, 100) } : {}),
    });
  }
  const edges: DesignGraph["edges"] = [];
  for (const e of v.edges) {
    if (
      !isObj(e) ||
      typeof e.id !== "string" ||
      typeof e.source !== "string" ||
      typeof e.target !== "string" ||
      !EDGE_KINDS.has(e.kind as EdgeKind)
    ) {
      return null;
    }
    edges.push({
      id: e.id.slice(0, 100),
      source: e.source.slice(0, 100),
      target: e.target.slice(0, 100),
      kind: e.kind as EdgeKind,
    });
  }
  return { nodes, edges };
}

function nodeName(graph: DesignGraph, id: string): string {
  const n = graph.nodes.find((x) => x.id === id);
  if (!n) return id;
  return n.label || getComponent(n.componentId)?.label || n.componentId;
}

function systemDesignHtml(name: string, m: Meta, results: Obj[]) {
  const r = results[0];
  if (!r) return `<h2>${esc(name)} — System Design</h2><p>No results.</p>`;

  const graph = parseGraph(r.graph);
  const challenge = getChallenge(str(r.challengeId, 100));
  let title = str(r.challengeTitle, 200);
  let difficulty = str(r.difficulty, 20);
  let hardPassed = num(r.hardPassed);
  let hardTotal = num(r.hardTotal);
  let softScore = num(r.softScore);
  let requirements = (Array.isArray(r.requirements) ? r.requirements : [])
    .slice(0, 50)
    .filter(isObj)
    .map((q) => ({ label: str(q.label, 300), passed: q.passed === true }));
  let dimensions = (Array.isArray(r.dimensions) ? r.dimensions : [])
    .slice(0, 20)
    .filter(isObj)
    .map((d) => ({ dimension: str(d.dimension, 50), score: num(d.score) }));
  let bottlenecks = (Array.isArray(r.bottlenecks) ? r.bottlenecks : [])
    .slice(0, 30)
    .map((b) => str(b, 300));
  let components = (Array.isArray(r.componentsUsed) ? r.componentsUsed : [])
    .slice(0, MAX_GRAPH_NODES)
    .map((c) => str(c, 100));
  let edgeCount = num(r.edgeCount);
  let verified = false;

  if (graph && challenge) {
    const v = runValidation(graph, challenge);
    title = challenge.title;
    difficulty = challenge.difficulty;
    hardPassed = v.hardPassed;
    hardTotal = v.hardTotal;
    softScore = v.softScore;
    requirements = v.hard.map((h) => ({ label: h.label, passed: h.passed }));
    dimensions = v.dimensions.map((d) => ({ dimension: d.dimension, score: d.score }));
    bottlenecks = v.bottlenecks;
    components = [...new Set(graph.nodes.map((n) => n.componentId))];
    edgeCount = graph.edges.length;
    verified = true;
  }

  const designHtml = graph
    ? `<h3>Design</h3>
    <p><strong>Components</strong></p>
    <ul>${graph.nodes
      .map((n) => `<li>${esc(nodeName(graph, n.id))}</li>`)
      .join("")}</ul>
    <p><strong>Connections</strong></p>
    <ul>${graph.edges
      .map(
        (e) =>
          `<li>${esc(nodeName(graph, e.source))} → ${esc(nodeName(graph, e.target))} (${esc(e.kind)})</li>`
      )
      .join("")}</ul>`
    : "";

  return {
    softScore,
    title,
    html: `
    <h2>${esc(name)} — System Design Challenge</h2>
    <p><strong>${esc(title)}</strong> (${esc(difficulty)}) · ${new Date().toDateString()}</p>
    ${cheatHtml(m)}${timerMetaHtml(m)}
    ${verified ? "" : `<p style="color:#b45309"><em>Scores are client-reported (no design graph submitted).</em></p>`}
    <p>Hard requirements: <strong>${hardPassed}/${hardTotal}</strong></p>
    <p>Soft score: <strong>${softScore}</strong> / 100</p>
    <h3>Requirements</h3>
    <ul>${requirements.map((q) => `<li>${q.passed ? "✅" : "❌"} ${esc(q.label)}</li>`).join("")}</ul>
    <h3>Quality dimensions</h3>
    <ul>${dimensions
      .map((d) => `<li>${esc(d.dimension)}: ${Math.round(d.score * 100)}%</li>`)
      .join("")}</ul>
    ${
      bottlenecks.length
        ? `<h3>Bottlenecks</h3><ul>${bottlenecks.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`
        : ""
    }
    ${designHtml}
    <p style="color:#64748b;font-size:13px">Components: ${esc(components.join(", "))} · Edges: ${edgeCount}</p>`,
  };
}

export type BuiltEmail =
  | { ok: true; examiner: string; subject: string; html: string }
  | { ok: false; error: string };

/** Validates an untrusted submission body and renders the examiner email. */
export function buildEmail(body: unknown): BuiltEmail {
  if (!isObj(body)) return { ok: false, error: "Body must be a JSON object" };
  // Old exam links send no `kind`; anything else unknown is rejected rather than emailed.
  if (body.kind !== undefined && !["exam", "quiz", "system-design"].includes(body.kind as string)) {
    return { ok: false, error: "Unknown kind" };
  }
  if (!Array.isArray(body.results)) return { ok: false, error: "results must be an array" };
  if (body.results.length === 0) return { ok: false, error: "results must not be empty" };
  if (body.results.length > MAX_RESULTS) return { ok: false, error: "Too many results" };
  if (!body.results.every(isObj)) return { ok: false, error: "Each result must be an object" };
  const results = body.results as Obj[];

  const name =
    str(body.applicantName, 100).replace(/[\u0000-\u001f\u007f]/g, " ").trim() || "Applicant";
  const meta: Meta = {
    timedOut: body.timedOut === true,
    timeLimitSeconds: optNum(body.timeLimitSeconds),
    timeUsedSeconds: optNum(body.timeUsedSeconds),
    cheatUsed: body.cheatUsed === true,
    mode: body.mode === "practice" ? "practice" : "assessment",
  };
  const examiner = str(body.examiner, 50);
  const cheatTag = meta.cheatUsed ? " [cheat mode]" : "";

  if (body.kind === "quiz") {
    const correct = results.filter((r) => r.correct === true).length;
    return {
      ok: true,
      examiner,
      html: quizHtml(name, meta, results),
      subject: `Quiz results: ${name} (${correct}/${results.length})${cheatTag}`,
    };
  }
  if (body.kind === "system-design") {
    const sd = systemDesignHtml(name, meta, results);
    if (typeof sd === "string") {
      return { ok: true, examiner, html: sd, subject: `System design: ${name} (no results)${cheatTag}` };
    }
    return {
      ok: true,
      examiner,
      html: sd.html,
      subject: `System design: ${name} (${sd.title || "challenge"} · ${sd.softScore} pts)${cheatTag}`,
    };
  }
  const solved = results.filter((r) => r.status === "passed").length;
  return {
    ok: true,
    examiner,
    html: examHtml(name, meta, results),
    subject: `Exam results: ${name} (${solved}/${results.length})${cheatTag}`,
  };
}

// ponytail: per-instance in-memory limiter — on multiple instances/serverless
// cold starts each gets its own bucket. Move to a shared store (Redis/KV)
// if abuse shows up.
export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 10_000) {
      for (const [k, ts] of hits) if (!ts.some((t) => now - t < windowMs)) hits.delete(k);
    }
    return true;
  };
}
