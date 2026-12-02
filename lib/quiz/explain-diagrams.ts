import type { QuizIllustration } from "./types.ts";
import type { QuizDiagramKey } from "./diagram-keys.ts";

/**
 * Diagrams shown after a question is answered, next to its explanation.
 * They may show the answer, so they never appear with the prompt.
 * One diagram usually teaches several questions — keep the mapping here.
 */
const groups: { diagram: QuizDiagramKey; alt: string; caption: string; ids: number[] }[] = [
  {
    diagram: "event-loop",
    alt: "Call stack fed by a microtask queue that is drained completely, then one task from the task queue",
    caption: "After sync code: drain every microtask, then run one task, repeat",
    ids: [15, 303, 306, 308, 310, 311, 312, 313, 173],
  },
  {
    diagram: "node-event-loop",
    alt: "Node event loop phases timers, pending, poll, check, close, with nextTick and microtasks drained after each callback",
    caption: "Node drains nextTick, then microtasks, after every callback; blocking code stalls all phases",
    ids: [155, 160, 171],
  },
  {
    diagram: "react-render-cycle",
    alt: "React trigger, render, commit, paint and effects, with setState in an effect looping back to render",
    caption: "Render reads a state snapshot; effects run after paint and can trigger another render",
    ids: [99, 105, 113, 114, 117],
  },
  {
    diagram: "references",
    alt: "Two names pointing to one object, and a spread copy whose nested object is still shared",
    caption: "Variables hold references; a shallow copy still shares nested objects",
    ids: [30, 100, 112, 276, 295],
  },
  {
    diagram: "box-model",
    alt: "Margin outside the border, padding between border and content",
    caption: "margin › border › padding › content",
    ids: [183, 192, 193, 196],
  },
  {
    diagram: "cascade",
    alt: "Cascade steps: origin and importance, then layers, then specificity, then source order",
    caption: "Each step only breaks ties left by the one above it",
    ids: [75, 82, 181, 185, 189, 195, 202],
  },
  {
    diagram: "server-client-boundary",
    alt: "A page Server Component rendering a 'use client' Cart; Cart's imports become client code, while Reviews passed as children stays server",
    caption: "'use client' marks an entry point; imports join the client bundle, children passed in stay on the server",
    ids: [351, 361, 387],
  },
  {
    diagram: "swr-timeline",
    alt: "After data changes, stale-while-revalidate serves the old page once while rebuilding; updateTag makes the next request wait for fresh data",
    caption: "Stale-while-revalidate vs immediate expiry for the first request after a change",
    ids: [357, 382, 388],
  },
  {
    diagram: "ppr-shell",
    alt: "A page with a static prerendered shell and a dashed Suspense hole streamed at request time",
    caption: "Static shell from cache; per-user parts stream inside Suspense",
    ids: [358, 385, 392],
  },
  {
    diagram: "tool-trust-boundary",
    alt: "Untrusted text flows into the model, which proposes tool calls; your tool handler checks permission before touching data",
    caption: "The model only proposes; your handler decides",
    ids: [406, 407],
  },
  {
    diagram: "rag-pipeline",
    alt: "Docs are chunked, embedded and indexed ahead of time; per question, top chunks are retrieved into the prompt and the answer cites them",
    caption: "Index ahead of time, retrieve per question",
    ids: [404, 410, 412],
  },
  {
    diagram: "context-window",
    alt: "One request: a cacheable instructions-and-docs prefix, then history, the question, and reserved output",
    caption: "Each request is all the model sees; keep the static part first for caching",
    ids: [403, 409],
  },
  {
    diagram: "agent-loop",
    alt: "Goal, plan, slice, verify, encode, with a loop from verify back to the next slice",
    caption: "Small verified slices; lessons go into the instructions file",
    ids: [415, 416, 417, 418],
  },
  {
    diagram: "n-plus-one",
    alt: "A query inside a loop makes 101 round trips; batching with WHERE id IN makes 2",
    caption: "Same data: 101 round trips vs 2",
    ids: [245],
  },
  {
    diagram: "queue-retry",
    alt: "API enqueues work; a worker retries with backoff, dead-letters after N tries, and checks an idempotency store first",
    caption: "Queues retry, so side effects must be idempotent",
    ids: [223, 346],
  },
  {
    diagram: "waterfall-parallel",
    alt: "Three sequential 300 ms awaits take 900 ms; started together with Promise.all they take 300 ms",
    caption: "Independent awaits in sequence add up; together they cost the slowest one",
    ids: [362],
  },
  {
    diagram: "expand-contract",
    alt: "Five migration steps: expand, dual-write, backfill, read new, contract; the old column is dropped only at the end",
    caption: "Every step keeps old and new app versions working",
    ids: [257, 372, 375],
  },
  {
    diagram: "index-vs-seqscan",
    alt: "An index scan walks a B-tree to matching rows in order; a sequential scan reads every row and then sorts",
    caption: "An index reads a few pages in order; a seq scan reads everything",
    ids: [215, 216],
  },
];

export const explainDiagrams = new Map<number, QuizIllustration>();
for (const { diagram, alt, caption, ids } of groups)
  for (const id of ids) {
    if (explainDiagrams.has(id)) throw new Error(`q${id} has two explain diagrams`);
    explainDiagrams.set(id, { kind: "svg", diagram, alt, caption });
  }
