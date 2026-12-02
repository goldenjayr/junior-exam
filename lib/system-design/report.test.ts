import assert from "node:assert/strict";
import { test } from "node:test";
import { aiReviewPrompt, designToText } from "./report.ts";
import { sanitizeGraph } from "./serialize.ts";
import { runValidation } from "./validate.ts";
import { getChallenge } from "./challenges/index.ts";
import { getReferenceSolution } from "./solutions.ts";

test("designToText lists components with counts and labeled edges", () => {
  const text = designToText({
    nodes: [
      { id: "a", componentId: "client", position: { x: 0, y: 0 } },
      { id: "b", componentId: "worker", position: { x: 0, y: 0 } },
      { id: "c", componentId: "worker", position: { x: 0, y: 0 } },
    ],
    edges: [{ id: "e", source: "a", target: "b", kind: "async" }],
  });
  assert.match(text, /Worker ×2/);
  assert.match(text, /Client \(Web\/Mobile\) → Worker \(async\)/);
  assert.equal(designToText({ nodes: [], edges: [] }), "(empty design)");
});

test("aiReviewPrompt includes challenge, design, and failing checks", () => {
  const c = getChallenge("url-shortener")!;
  const graph = getReferenceSolution("url-shortener", "simple")!;
  const p = aiReviewPrompt(c, graph, runValidation(graph, c));
  assert.match(p, /URL Shortener/);
  assert.match(p, /<my_design>/);
  assert.match(p, /All hard requirements pass/);
});

test("sanitizeGraph drops malformed nodes, dangling edges, self-loops, and bad kinds", () => {
  assert.equal(sanitizeGraph({ nodes: "x", edges: [] }), null);
  assert.equal(sanitizeGraph(null), null);
  const g = sanitizeGraph({
    nodes: [
      { id: "a", componentId: "client", position: { x: 1, y: 2 } },
      { id: "b", componentId: "cache", position: { x: "bad", y: 0 } },
      { id: "c", componentId: "database", position: { x: 0, y: 0 } },
    ],
    edges: [
      { id: "1", source: "a", target: "c", kind: "weird" },
      { id: "2", source: "a", target: "b", kind: "data" },
      { id: "3", source: "a", target: "a", kind: "data" },
    ],
  })!;
  assert.deepEqual(g.nodes.map((n) => n.id), ["a", "c"]);
  assert.deepEqual(g.edges, [{ id: "1", source: "a", target: "c", kind: "request" }]);
});
