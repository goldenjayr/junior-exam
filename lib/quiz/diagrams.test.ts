import assert from "node:assert/strict";
import test from "node:test";
import { quizDiagramKeys } from "./diagram-keys.ts";

const expected = [
  "request-path",
  "load-balancer",
  "cdn-origin",
  "reverse-proxy",
  "nextjs-layers",
  "ci-cd-pipeline",
  "blue-green",
  "cache-layers",
  "event-loop",
  "react-render-cycle",
  "node-event-loop",
  "references",
  "box-model",
  "cascade",
  "server-client-boundary",
  "swr-timeline",
  "ppr-shell",
  "tool-trust-boundary",
  "rag-pipeline",
  "context-window",
  "agent-loop",
  "n-plus-one",
  "queue-retry",
  "waterfall-parallel",
  "expand-contract",
  "index-vs-seqscan",
] as const;

test("quiz diagram registry exposes the locked SVG keys", () => {
  assert.deepEqual([...quizDiagramKeys].sort(), [...expected].sort());
});
