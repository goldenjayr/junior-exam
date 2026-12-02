import assert from "node:assert/strict";
import { test } from "node:test";
import { runValidation } from "./validate.ts";
import { buildPredicateContext, runPredicate } from "./predicates.ts";
import { getChallenge } from "./challenges/index.ts";
import type { DesignGraph, EdgeKind } from "./types.ts";

// Tiny graph builder: g(["client","api-gateway"], [[0,1]])
function g(types: string[], edges: [number, number, EdgeKind?][] = []): DesignGraph {
  return {
    nodes: types.map((componentId, i) => ({ id: `n${i}`, componentId, position: { x: i * 100, y: 0 } })),
    edges: edges.map(([s, t, kind = "request"]) => ({ id: `e${s}-${t}`, source: `n${s}`, target: `n${t}`, kind })),
  };
}
const pred = (name: string, graph: DesignGraph) => runPredicate(name, buildPredicateContext(graph)).passed;
const hard = (id: string, graph: DesignGraph) => {
  const v = runValidation(graph, getChallenge(id)!);
  return `${v.hardPassed}/${v.hardTotal}`;
};

test("disconnected rate limiter parts no longer pass every requirement", () => {
  const v = runValidation(g(["api-gateway", "rate-limiter", "cache", "monitoring", "client"], [[4, 3]]), getChallenge("rate-limiter")!);
  assert.ok(v.hardPassed < v.hardTotal, hard("rate-limiter", g([])));
});

test("file storage without a client fails", () => {
  const v = runValidation(g(["auth-service", "object-storage", "database", "cdn"], [[3, 1]]), getChallenge("file-storage")!);
  assert.ok(v.hardPassed < v.hardTotal);
});

test("cache-aside (service → cache and service → db) counts as cache before db", () => {
  assert.equal(pred("hasCacheBeforeDb", g(["client", "api-gateway", "cache", "database"], [[0, 1], [1, 2], [1, 3]])), true);
  assert.equal(pred("hasCacheBeforeDb", g(["cache", "database"], [[0, 1]])), true);
  assert.equal(pred("hasCacheBeforeDb", g(["api-gateway", "cache", "database"], [[0, 2]])), false);
});

test("client talking straight to the cache is rejected", () => {
  assert.equal(pred("noDirectClientToDb", g(["client", "cache", "database"], [[0, 1], [1, 2]])), false);
  assert.equal(pred("noDirectClientToDb", g(["client", "api-gateway", "cache"], [[0, 1], [1, 2]])), true);
});

test("queue producer must be reachable from a client", () => {
  assert.equal(pred("hasQueueForWritePath", g(["worker", "message-queue", "worker"], [[0, 1], [1, 2]])), false);
  assert.equal(pred("hasQueueForWritePath", g(["client", "feed-service", "message-queue"], [[0, 1], [1, 2]])), true);
});

test("an unconnected load balancer is not a redundancy signal", () => {
  assert.equal(pred("hasRedundancySignal", g(["load-balancer"])), false);
  assert.equal(pred("hasRedundancySignal", g(["load-balancer", "api-gateway"], [[0, 1]])), true);
});

test("empty canvas scores zero soft points", () => {
  assert.equal(runValidation(g([]), getChallenge("url-shortener")!).softScore, 0);
});

test("dimension tips come from that dimension's failed rule", () => {
  const v = runValidation(g(["client", "api-gateway"], [[0, 1]]), getChallenge("news-feed")!);
  const latency = v.dimensions.find((d) => d.dimension === "latency")!;
  const reliability = v.dimensions.find((d) => d.dimension === "reliability")!;
  assert.ok(latency.tip && reliability.tip && latency.tip !== reliability.tip);
});
