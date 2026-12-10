import assert from "node:assert/strict";
import test from "node:test";
import {
  cleanName,
  describeAnswer,
  isPin,
  joinProblem,
  makePin,
  points,
  publicQuestion,
  ranked,
  scoreRound,
  isAnswerValue,
  secondsFor,
  tallyRound,
  type LiveQuestion,
  type ReceivedAnswer,
} from "./game.ts";
import type { AnswerValue } from "../quiz/types.ts";

const base = { topic: "javascript", difficulty: "easy" } as const;
const at = (value: AnswerValue): ReceivedAnswer => ({ value, elapsedMs: 1000 });
const tally = (q: LiveQuestion, answers: Record<string, ReceivedAnswer>) => tallyRound(q, publicQuestion(q), answers);

const single: LiveQuestion = {
  id: 1,
  topic: "javascript",
  difficulty: "easy",
  type: "single",
  prompt: "Pick b",
  options: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ],
  correctId: "b",
};

test("speed scoring follows Kahoot's classic formula", () => {
  assert.equal(points(false, 100, 20_000), 0);
  assert.equal(points(true, 300, 20_000), 1000, "under half a second gets full points");
  assert.equal(points(true, 10_000, 20_000), 750);
  assert.equal(points(true, 20_000, 20_000), 500, "a last-second right answer still gets half");
  assert.equal(points(true, 99_000, 20_000), 500, "late arrivals are clamped");
});

test("players never receive the answer key", () => {
  const pub = publicQuestion(single);
  assert.equal("correctId" in pub, false);
  const bool = publicQuestion({ ...single, type: "boolean", correct: false } as LiveQuestion);
  assert.ok("options" in bool);
  assert.deepEqual(bool.options.map((o) => o.id), ["true", "false"]);
  assert.equal("correct" in bool, false);
});

test("a round adds points, tallies votes and marks who skipped", () => {
  const players = [
    { id: "p1", name: "Ana", score: 0 },
    { id: "p2", name: "Ben", score: 100 },
    { id: "p3", name: "Cy", score: 0 },
  ];
  const r = scoreRound(
    single,
    players,
    {
      p1: { value: { type: "single", id: "b" }, elapsedMs: 10_000 },
      p2: { value: { type: "single", id: "a" }, elapsedMs: 1_000 },
    },
    20_000
  );
  assert.deepEqual(r.results.p1, { correct: true, gained: 750, answered: true });
  assert.deepEqual(r.results.p2, { correct: false, gained: 0, answered: true });
  assert.deepEqual(r.results.p3, { correct: false, gained: 0, answered: false });
  assert.deepEqual(ranked(r.players).map((p) => [p.name, p.score]), [["Ana", 750], ["Ben", 100], ["Cy", 0]]);
});

test("a spoofed answer of the wrong type scores nothing", () => {
  const r = scoreRound(single, [{ id: "p", name: "X", score: 0 }], { p: { value: { type: "boolean", value: true }, elapsedMs: 0 } }, 20_000);
  assert.equal(r.results.p.gained, 0);
});

test("nicknames are trimmed, capped and unique per game", () => {
  assert.equal(cleanName("  Jay   R  "), "Jay R");
  assert.equal(cleanName("x".repeat(40)).length, 20);
  const players = [{ id: "p1", name: "Jay", score: 0 }];
  assert.match(joinProblem(players, "p2", "jay") ?? "", /taken/);
  assert.equal(joinProblem(players, "p1", "Jay"), null, "rejoining with your own name is fine");
  assert.match(joinProblem(players, "p2", "") ?? "", /nickname/);
});

test("PINs are six digits", () => {
  assert.equal(makePin(() => 0), "100000");
  assert.equal(makePin(() => 0.999999), "999999");
  assert.ok(isPin(makePin()));
  assert.equal(isPin("12345"), false);
});

test("speed bonus off: every right answer scores the same", () => {
  assert.equal(points(true, 19_000, 20_000, false), 1000);
  assert.equal(points(false, 100, 20_000, false), 0);
});

test("choice tally: votes per option and who picked what", () => {
  const t = tally(single, { p1: at({ type: "single", id: "a" }), p2: at({ type: "single", id: "b" }) });
  assert.deepEqual(t.rows.map((r) => [r.id, r.count, r.right]), [["a", 1, false], ["b", 1, true]]);
  assert.deepEqual(t.picks, { p1: ["a"], p2: ["b"] });
  assert.deepEqual(t.answerIds, ["b"]);
  assert.equal(t.voters, 2);
});

const fill: LiveQuestion = { ...base, id: 2, type: "fill", prompt: "Hook?", accept: ["useMemo", "React.useMemo"] };

test("typed answers: every right spelling joins the model answer; wrong ones group by text", () => {
  const t = tally(fill, {
    a: at({ type: "fill", text: "useMemo" }),
    b: at({ type: "fill", text: " react.usememo " }),
    c: at({ type: "fill", text: "useEffect" }),
    d: at({ type: "fill", text: "USEEFFECT" }),
  });
  assert.deepEqual(t.rows.map((r) => [r.label, r.count, r.right]), [["useMemo", 2, true], ["useEffect", 2, false]]);
  assert.deepEqual(t.picks.d, t.picks.c, "same text, same row, so hovering links them");
  assert.equal(t.said.b, "react.usememo");
  const pub = publicQuestion(fill);
  assert.equal("accept" in pub, false, "the accepted answers never reach phones");
});

test("typed answers beyond the top few share an Other row", () => {
  const answers = Object.fromEntries(["w1", "w2", "w3", "w4", "w5", "w6"].map((t) => [t, at({ type: "fill", text: t })]));
  const t = tally(fill, answers);
  assert.equal(t.rows.length, 6, "model answer + 4 wrong + other");
  assert.deepEqual(t.rows.at(-1), { id: "other", label: "2 other answers", right: false, count: 2 });
  assert.ok(Object.values(t.picks).filter((p) => p[0] === "other").length === 2);
});

const order: LiveQuestion = {
  ...base,
  id: 3,
  type: "order",
  prompt: "Order",
  items: [
    { id: "x", label: "X" },
    { id: "y", label: "Y" },
    { id: "z", label: "Z" },
  ],
  correctOrder: ["x", "y", "z"],
};

test("order: rows are the right order, counted by who placed each step", () => {
  const t = tally(order, { a: at({ type: "order", order: ["x", "z", "y"] }), b: at({ type: "order", order: ["x", "y", "z"] }) });
  assert.deepEqual(t.rows.map((r) => [r.label, r.count]), [["X", 2], ["Y", 1], ["Z", 1]]);
  assert.equal(t.said.a, "1/3 in place");
  assert.equal("correctOrder" in publicQuestion(order), false);
  assert.equal(describeAnswer(publicQuestion(order), { type: "order", order: ["z", "x", "y"] }), "Z → X → Y");
});

const match: LiveQuestion = {
  ...base,
  id: 4,
  type: "match",
  prompt: "Match",
  left: [
    { id: "l1", label: "GET" },
    { id: "l2", label: "POST" },
  ],
  right: [
    { id: "r1", label: "read" },
    { id: "r2", label: "create" },
  ],
  pairs: { l1: "r1", l2: "r2" },
};

test("match: rows are the right pairs, counted by who matched each", () => {
  const t = tally(match, { a: at({ type: "match", pairs: { l1: "r1", l2: "r1" } }) });
  assert.deepEqual(t.rows.map((r) => [r.label, r.count]), [["GET → read", 1], ["POST → create", 0]]);
  assert.equal(t.said.a, "1/2 matched");
  assert.equal("pairs" in publicQuestion(match), false);
});

test("hotspot: regions become options labelled with their code line", () => {
  const q: LiveQuestion = {
    ...base,
    id: 5,
    type: "hotspot",
    prompt: "Bug?",
    code: "let a = 1;\n  if (a = 2) {}",
    regions: [
      { id: "l1", label: "line 1", startLine: 1, endLine: 1 },
      { id: "l2", label: "line 2", startLine: 2, endLine: 2 },
    ],
    correctRegionId: "l2",
  };
  const pub = publicQuestion(q);
  assert.ok("options" in pub && pub.options[1].label === "Line 2: if (a = 2) {}");
  assert.equal("correctRegionId" in pub, false);
  assert.ok(pub.type === "hotspot" && pub.regions.every((r) => r.label === ""), "authored labels can hint at the bug");
  const t = tally(q, { a: at({ type: "hotspot", regionId: "l2" }) });
  assert.deepEqual(t.answerIds, ["l2"]);
  assert.equal(t.said.a, "Line 2");
});

test("the host refuses malformed answers before grading", () => {
  assert.ok(isAnswerValue({ type: "multi", ids: ["a", "b"] }));
  assert.ok(isAnswerValue({ type: "fill", text: "dirname" }));
  assert.ok(isAnswerValue({ type: "match", pairs: { a: "x" } }));
  assert.equal(isAnswerValue({ type: "multi", ids: ["a", "a"] }), false, "repeats would pass the set check");
  assert.equal(isAnswerValue({ type: "fill", text: 42 }), false);
  assert.equal(isAnswerValue({ type: "fill", text: "x".repeat(501) }), false);
  assert.equal(isAnswerValue({ type: "order" }), false);
  assert.equal(isAnswerValue(null), false);
});

test("typing and arranging questions get extra time", () => {
  assert.equal(secondsFor(single, 20), 20);
  assert.equal(secondsFor(fill, 20), 30);
  assert.equal(secondsFor(order, 20), 40);
  assert.equal(secondsFor(fill, 10), 15);
});

test("snippet: options carry the code, without the answer", () => {
  const q: LiveQuestion = { ...base, id: 6, type: "snippet", prompt: "Pick", snippets: [{ id: "s1", code: "a()" }], correctId: "s1" };
  const pub = publicQuestion(q);
  assert.ok("options" in pub && pub.options[0].label === "a()");
  assert.equal("correctId" in pub, false);
});
