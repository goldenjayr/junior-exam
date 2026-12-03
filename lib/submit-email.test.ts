// Run with: npm test
import assert from "node:assert";
import test from "node:test";
import { buildEmail, createRateLimiter, parseGraph } from "./submit-email.ts";
import { getReferenceSolution } from "./system-design/solutions.ts";

test("buildEmail rejects non-object bodies and non-array results", () => {
  assert.strictEqual(buildEmail(null).ok, false);
  assert.strictEqual(buildEmail("x").ok, false);
  assert.strictEqual(buildEmail({ results: "nope" }).ok, false);
  assert.strictEqual(buildEmail({ results: [1] }).ok, false);
});

test("buildEmail escapes strings and coerces numbers", () => {
  const out = buildEmail({
    kind: "exam",
    applicantName: "<img src=x onerror=alert(1)>",
    results: [
      {
        title: "<b>t</b>",
        difficulty: "easy",
        status: "passed",
        passed: "<script>",
        total: 3,
        code: "</pre><script>alert(1)</script>",
      },
    ],
  });
  assert.ok(out.ok);
  if (!out.ok) return;
  assert.ok(!out.html.includes("<script>"));
  assert.ok(!out.html.includes("<img"));
  assert.ok(out.html.includes("0/3 tests"));
});

test("buildEmail shows a cheat warning when cheatUsed is true", () => {
  const out = buildEmail({ kind: "quiz", cheatUsed: true, results: [{ correct: true }] });
  assert.ok(out.ok && /cheat mode/i.test(out.html) && /cheat mode/.test(out.subject));
  const clean = buildEmail({ kind: "quiz", results: [{ correct: true }] });
  assert.ok(clean.ok && !/cheat mode/i.test(clean.html));
});

test("system-design scores are recomputed server-side from the graph", () => {
  const graph = getReferenceSolution("url-shortener", "advanced");
  assert.ok(graph);
  const out = buildEmail({
    kind: "system-design",
    results: [
      {
        challengeId: "url-shortener",
        challengeTitle: "Fake",
        difficulty: "easy",
        hardPassed: 999,
        hardTotal: 999,
        softScore: 999,
        requirements: [],
        dimensions: [],
        bottlenecks: [],
        componentsUsed: [],
        edgeCount: 0,
        graph,
      },
    ],
  });
  assert.ok(out.ok);
  if (!out.ok) return;
  assert.ok(!out.html.includes("999"));
  assert.ok(!out.subject.includes("999"));
  assert.ok(out.html.includes(" → "), "renders edges");
  assert.ok(!out.html.includes("client-reported"));
});

test("system-design without a graph is marked client-reported", () => {
  const out = buildEmail({
    kind: "system-design",
    results: [{ challengeId: "url-shortener", softScore: 50 }],
  });
  assert.ok(out.ok && out.html.includes("client-reported"));
});

test("parseGraph rejects malformed and oversized graphs", () => {
  assert.strictEqual(parseGraph(undefined), null);
  assert.strictEqual(parseGraph({ nodes: [{ id: 1 }], edges: [] }), null);
  assert.strictEqual(
    parseGraph({ nodes: [], edges: [{ id: "e", source: "a", target: "b", kind: "teleport" }] }),
    null
  );
  const many = Array.from({ length: 201 }, (_, i) => ({
    id: String(i),
    componentId: "cache",
    position: { x: 0, y: 0 },
  }));
  assert.strictEqual(parseGraph({ nodes: many, edges: [] }), null);
});

test("rate limiter allows max hits per window per key", () => {
  const allow = createRateLimiter(2, 1000);
  assert.strictEqual(allow("a", 0), true);
  assert.strictEqual(allow("a", 10), true);
  assert.strictEqual(allow("a", 20), false);
  assert.strictEqual(allow("b", 20), true);
  assert.strictEqual(allow("a", 1500), true);
});

test("rejects unknown kinds and empty results instead of emailing them", () => {
  assert.equal(buildEmail({ kind: "nope", results: [{}] }).ok, false);
  assert.equal(buildEmail({ kind: "quiz", results: [] }).ok, false);
});

test("quiz email includes a skills profile derived from question ids", () => {
  const out = buildEmail({
    kind: "quiz",
    results: [
      { id: 406, correct: true, prompt: "a", topic: "spoofed-topic", difficulty: "easy", type: "single", answer: "x" },
      { id: 407, correct: false, prompt: "b", topic: "spoofed-topic", difficulty: "easy", type: "single", answer: "x" },
      { id: 999999, correct: true, prompt: "unknown id", topic: "x", difficulty: "easy", type: "single", answer: "x" },
    ],
  });
  assert.ok(out.ok);
  if (!out.ok) return;
  assert.ok(out.html.includes("Skills profile"));
  assert.ok(out.html.includes("Security"), "domain comes from the question bank");
  assert.ok(out.html.includes("1/2 (50%)"));
  assert.ok(!out.html.includes("spoofed-topic</td>"), "client-sent topic is not used for the profile");
});

test("quiz email without usable ids has no skills profile", () => {
  const out = buildEmail({ kind: "quiz", results: [{ correct: true, prompt: "a" }] });
  assert.ok(out.ok && !out.html.includes("Skills profile"));
});

