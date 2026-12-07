import type { QuizIllustration } from "../quiz/types.ts";
import type { QuizDiagramKey } from "../quiz/diagram-keys.ts";

/** One teaching diagram per lesson where a picture genuinely helps. Key: "track/lesson". */
const map: Record<string, [QuizDiagramKey, string, string]> = {
  "agentic/plan-then-build": ["agent-loop", "Goal, plan, slice, verify, encode, looping over small slices", "Each slice is verified before the next one builds on it"],
  "ai/tokens-context": ["context-window", "One request's context: cacheable prefix, history, question, reserved output", "Each request is all the model sees"],
  "ai/rag": ["rag-pipeline", "Docs chunked, embedded and indexed ahead of time; per question, top chunks go into the prompt", "Index ahead of time, retrieve per question"],
  "ai/tool-use": ["tool-trust-boundary", "The model proposes tool calls; your handler checks permission before running them", "The model only proposes; your code decides"],
  "ai/prompt-injection": ["tool-trust-boundary", "Untrusted text can steer the model; only your handler can stop a harmful call", "Contain what an injected model can do"],
  "ai/cost-latency": ["context-window", "A static prefix first and byte-identical, so a prompt cache can reuse it", "Static first, changing parts last"],
  "rendering/ssg": ["cdn-origin", "A CDN serving prebuilt pages in front of the origin", "Built once, served from the edge"],
  "rendering/isr": ["swr-timeline", "Stale-while-revalidate vs immediate expiry after data changes", "What the first request after a change gets"],
  "rendering/streaming": ["ppr-shell", "A static shell with a Suspense hole streamed per request", "Static shell first, per-user parts stream in"],
  "rendering/server-components": ["server-client-boundary", "'use client' marks an entry point; imports join the client bundle, children stay server", "Where the client boundary actually falls"],
  "rendering/edge-vs-node": ["request-path", "Client, edge or proxy, app, database", "Every hop the request takes"],
  "rendering/caching-layers": ["cache-layers", "Browser cache, CDN, app cache, database", "Each layer must be invalidated separately"],
  "system-design/horizontal-scaling": ["load-balancer", "A load balancer spreading requests across app instances", "Stateless instances behind a balancer"],
  "system-design/caching-strategies": ["cache-layers", "Browser cache, CDN, app cache, database", "More layers, more places to go stale"],
  "system-design/queues-async": ["queue-retry", "API enqueues; a worker retries with backoff and dead-letters after N tries", "Slow or flaky work moves off the request path"],
  "system-design/idempotency": ["queue-retry", "Retries can repeat work, so the worker checks an idempotency store first", "Retries are safe only if repeats are harmless"],
  "system-design/data-scaling": ["index-vs-seqscan", "An index scan reads a few pages in order; a sequential scan reads every row", "Indexes first, before replicas and shards"],
  "data-intensive/the-one-picture": ["system-picture", "User, app server and database, with optional cache, search and queue", "Start here; add pieces for a named problem"],
  "data-intensive/reliable-scalable-maintainable": ["three-goals", "A triangle with reliable, scalable and maintainable at the corners", "Every choice pulls on at least one corner"],
  "data-intensive/ship-safely": ["gradual-rollout", "Staging, then 5, 20, 50 and 100 percent, with monitoring and rollback", "Widen only while the numbers stay healthy"],
  "data-intensive/scale-out": ["scaling-levels", "Three levels of scaling from one server to replicas, shards, cache and queues", "Climb one level at a time"],
  "data-intensive/sql-vs-nosql": ["doc-vs-relational", "A JSON document with copied friend names beside people and friendships tables", "Copy for fast reads, or store once and join"],
  "data-intensive/transactions-acid": ["lost-update", "Two clients read 1,500; one withdraws 200, the other withdraws 1,500 on stale data", "The second action used a stale read"],
  "data-intensive/indexes": ["index-vs-seqscan", "An index scan reads a few pages; a sequential scan reads every row", "Faster reads, slightly slower writes"],
  "data-intensive/lsm-vs-btree": ["lsm-vs-btree", "LSM tree files merged in the background versus a B-tree of pages", "Append and merge, versus find and update in place"],
  "data-intensive/special-databases": ["inverted-index", "An index from each word to the documents containing it", "Search a word with one lookup"],
  "data-intensive/how-services-talk": ["service-comms", "REST for public clients, gRPC internally, a queue as a buffer", "Pick the channel by who is on the other end"],
};

export function lessonDiagram(track: string, lesson: string): QuizIllustration | undefined {
  const hit = map[`${track}/${lesson}`];
  return hit && { kind: "svg", diagram: hit[0], alt: hit[1], caption: hit[2] };
}

export const lessonDiagramKeys = Object.keys(map);
