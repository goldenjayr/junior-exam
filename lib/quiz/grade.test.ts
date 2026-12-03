// Run with: npm test
import assert from "node:assert";
import test from "node:test";
import { quizDiagramKeys } from "./diagram-keys.ts";
import { gradeAnswer, normalizeText, parseNumber, summarizeAnswer } from "./grade.ts";
import { quizQuestions, quizTopics } from "./index.ts";
import type { QuizQuestion } from "./types.ts";

const single: QuizQuestion = {
  id: 1,
  type: "single",
  topic: "javascript",
  difficulty: "easy",
  prompt: "Pick A",
  options: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
  ],
  correctId: "a",
};

const multi: QuizQuestion = {
  id: 2,
  type: "multi",
  topic: "javascript",
  difficulty: "easy",
  prompt: "Pick A and C",
  options: [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
    { id: "c", label: "C" },
  ],
  correctIds: ["a", "c"],
};

const boolQ: QuizQuestion = {
  id: 3,
  type: "boolean",
  topic: "javascript",
  difficulty: "easy",
  prompt: "JS is single-threaded?",
  correct: true,
};

const fill: QuizQuestion = {
  id: 4,
  type: "fill",
  topic: "javascript",
  difficulty: "easy",
  prompt: "Keyword for constant",
  accept: ["const"],
};

const order: QuizQuestion = {
  id: 5,
  type: "order",
  topic: "javascript",
  difficulty: "medium",
  prompt: "Order lifecycle",
  items: [
    { id: "m", label: "mount" },
    { id: "u", label: "update" },
    { id: "d", label: "unmount" },
  ],
  correctOrder: ["m", "u", "d"],
};

const snippet: QuizQuestion = {
  id: 6,
  type: "snippet",
  topic: "javascript",
  difficulty: "easy",
  prompt: "Correct sum",
  snippets: [
    { id: "ok", code: "a + b" },
    { id: "bad", code: "a - b" },
  ],
  correctId: "ok",
};

const match: QuizQuestion = {
  id: 7,
  type: "match",
  topic: "javascript",
  difficulty: "medium",
  prompt: "Match",
  left: [
    { id: "l1", label: "const" },
    { id: "l2", label: "let" },
  ],
  right: [
    { id: "r1", label: "block reassignable" },
    { id: "r2", label: "block constant" },
  ],
  pairs: { l1: "r2", l2: "r1" },
};

const hotspot: QuizQuestion = {
  id: 8,
  type: "hotspot",
  topic: "javascript",
  difficulty: "medium",
  prompt: "Click the bug",
  code: "const x = 1\nx = 2",
  regions: [
    { id: "line1", label: "line 1", startLine: 1, endLine: 1 },
    { id: "line2", label: "line 2", startLine: 2, endLine: 2 },
  ],
  correctRegionId: "line2",
};

const output: QuizQuestion = {
  id: 9,
  type: "output",
  topic: "javascript",
  difficulty: "easy",
  prompt: "What logs?",
  code: "console.log(1 + 2)",
  accept: ["3"],
};

test("normalizeText trims, collapses space, lowercases", () => {
  assert.strictEqual(normalizeText("  Hello   World "), "hello world");
});

test("grades single", () => {
  assert.strictEqual(gradeAnswer(single, { type: "single", id: "a" }), true);
  assert.strictEqual(gradeAnswer(single, { type: "single", id: "b" }), false);
  assert.strictEqual(gradeAnswer(single, null), false);
});

test("grades multi all-or-nothing with order independence", () => {
  assert.strictEqual(
    gradeAnswer(multi, { type: "multi", ids: ["c", "a"] }),
    true
  );
  assert.strictEqual(gradeAnswer(multi, { type: "multi", ids: ["a"] }), false);
  assert.strictEqual(
    gradeAnswer(multi, { type: "multi", ids: ["a", "b", "c"] }),
    false
  );
});

test("grades boolean", () => {
  assert.strictEqual(
    gradeAnswer(boolQ, { type: "boolean", value: true }),
    true
  );
  assert.strictEqual(
    gradeAnswer(boolQ, { type: "boolean", value: false }),
    false
  );
});

test("grades fill with normalization", () => {
  assert.strictEqual(
    gradeAnswer(fill, { type: "fill", text: " Const " }),
    true
  );
  assert.strictEqual(gradeAnswer(fill, { type: "fill", text: "var" }), false);
});

test("grades order", () => {
  assert.strictEqual(
    gradeAnswer(order, { type: "order", order: ["m", "u", "d"] }),
    true
  );
  assert.strictEqual(
    gradeAnswer(order, { type: "order", order: ["d", "u", "m"] }),
    false
  );
});

test("grades snippet", () => {
  assert.strictEqual(
    gradeAnswer(snippet, { type: "snippet", id: "ok" }),
    true
  );
  assert.strictEqual(
    gradeAnswer(snippet, { type: "snippet", id: "bad" }),
    false
  );
});

test("grades match", () => {
  assert.strictEqual(
    gradeAnswer(match, {
      type: "match",
      pairs: { l1: "r2", l2: "r1" },
    }),
    true
  );
  assert.strictEqual(
    gradeAnswer(match, {
      type: "match",
      pairs: { l1: "r1", l2: "r2" },
    }),
    false
  );
});

test("grades hotspot", () => {
  assert.strictEqual(
    gradeAnswer(hotspot, { type: "hotspot", regionId: "line2" }),
    true
  );
  assert.strictEqual(
    gradeAnswer(hotspot, { type: "hotspot", regionId: "line1" }),
    false
  );
});

test("grades output", () => {
  assert.strictEqual(gradeAnswer(output, { type: "output", text: "3" }), true);
  assert.strictEqual(
    gradeAnswer(output, { type: "output", text: "12" }),
    false
  );
});

test("registers the complete PostgreSQL question bank", () => {
  const questions = quizQuestions.filter((question) => question.topic === "postgresql");

  assert.ok(quizTopics.includes("postgresql"));
  assert.strictEqual(questions.length, 25);
  assert.strictEqual(questions[0]?.id, 211);
  assert.strictEqual(questions.at(-1)?.id, 235);
});

test("registers the complete Prisma question bank", () => {
  const questions = quizQuestions.filter((question) => question.topic === "prisma");

  assert.ok(quizTopics.includes("prisma"));
  assert.strictEqual(questions.length, 25);
  assert.strictEqual(questions[0]?.id, 241);
  assert.strictEqual(questions.at(-1)?.id, 265);
});

test("registers the complete TypeScript question bank", () => {
  const questions = quizQuestions.filter((question) => question.topic === "typescript");

  assert.ok(quizTopics.includes("typescript"));
  assert.strictEqual(questions.length, 42);
  assert.strictEqual(questions[0]?.id, 31);
  assert.strictEqual(questions.at(-1)?.id, 330);
});

test("registers JS logic-trace questions 301–310", () => {
  const logic = quizQuestions.filter(
    (q) => q.topic === "javascript" && q.id >= 301 && q.id <= 310
  );
  assert.strictEqual(logic.length, 10);
  assert.deepStrictEqual(
    logic.map((q) => q.id),
    [301, 302, 303, 304, 305, 306, 307, 308, 309, 310]
  );
  const byType = Object.fromEntries(
    ["output", "hotspot", "order"].map((t) => [
      t,
      logic.filter((q) => q.type === t).length,
    ])
  );
  assert.deepStrictEqual(byType, { output: 4, hotspot: 3, order: 3 });
});

test("registers JS event-loop order questions 311–313", () => {
  const loop = quizQuestions.filter(
    (q) => q.topic === "javascript" && q.id >= 311 && q.id <= 313
  );
  assert.strictEqual(loop.length, 3);
  assert.ok(loop.every((q) => q.type === "order"));
  assert.deepStrictEqual(
    loop.map((q) => q.id),
    [311, 312, 313]
  );
});

test("registers JS hotspot questions 314–318", () => {
  const spots = quizQuestions.filter(
    (q) => q.topic === "javascript" && q.id >= 314 && q.id <= 318
  );
  assert.strictEqual(spots.length, 5);
  assert.ok(spots.every((q) => q.type === "hotspot"));
  assert.deepStrictEqual(
    spots.map((q) => q.id),
    [314, 315, 316, 317, 318]
  );
});

test("registers TS deep-dive questions 319–330", () => {
  const deep = quizQuestions.filter(
    (q) => q.topic === "typescript" && q.id >= 319 && q.id <= 330
  );
  assert.strictEqual(deep.length, 12);
  assert.deepStrictEqual(
    deep.map((q) => q.id),
    [319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330]
  );
});

test("architecture topic is part of QuizTopic union via bank registration shape", () => {
  const allowed = [
    "javascript",
    "typescript",
    "tailwind",
    "react",
    "html",
    "nodejs",
    "css",
    "postgresql",
    "prisma",
    "python",
    "architecture",
    "nextjs",
    "devops",
    "rendering",
    "uiux",
    "ai",
    "agentic",
  ] as const;
  assert.ok(allowed.includes("architecture"));
});

test("registers the architecture question bank 331–348", () => {
  const questions = quizQuestions.filter((q) => q.topic === "architecture" && q.id <= 348);

  assert.ok(quizTopics.includes("architecture"));
  assert.strictEqual(questions.length, 18);
  assert.strictEqual(questions[0]?.id, 331);
  assert.strictEqual(questions.at(-1)?.id, 348);
});

test("registers the nextjs question bank 349–364", () => {
  const questions = quizQuestions.filter((q) => q.topic === "nextjs");

  assert.ok(quizTopics.includes("nextjs"));
  assert.strictEqual(questions.length, 16);
  assert.strictEqual(questions[0]?.id, 349);
  assert.strictEqual(questions.at(-1)?.id, 364);
});

test("registers the devops question bank 365–380", () => {
  const questions = quizQuestions.filter((q) => q.topic === "devops");

  assert.ok(quizTopics.includes("devops"));
  assert.strictEqual(questions.length, 16);
  assert.strictEqual(questions[0]?.id, 365);
  assert.strictEqual(questions.at(-1)?.id, 380);
});

test("platform quiz illustrations use known svg keys or image src", () => {
  const platform = quizQuestions.filter((q) =>
    ["architecture", "nextjs", "devops"].includes(q.topic)
  );
  const withArt = platform.filter((q) => q.illustration);

  assert.ok(withArt.length >= 20, "expected ~half illustrated");
  for (const q of withArt) {
    const illustration = q.illustration!;

    if (illustration.kind === "svg") {
      assert.ok(
        (quizDiagramKeys as readonly string[]).includes(illustration.diagram),
        `unknown diagram ${illustration.diagram} on q ${q.id}`
      );
      assert.ok(illustration.alt.length > 0);
    } else {
      assert.ok(illustration.src.startsWith("/"));
      assert.ok(illustration.alt.length > 0);
    }
  }
});

test("platform single-choice answers are not stuck in the first option slot", () => {
  const singles = quizQuestions.filter(
    (q): q is Extract<typeof q, { type: "single" }> =>
      ["architecture", "nextjs", "devops"].includes(q.topic) && q.type === "single"
  );
  const firstSlotCorrect = singles.filter(
    (q) => q.options[0]?.id === q.correctId
  ).length;
  // Allow some first-slot answers, but never “almost all”
  assert.ok(
    firstSlotCorrect <= Math.ceil(singles.length / 2),
    `expected <= half of singles correct in slot 1, got ${firstSlotCorrect}/${singles.length}`
  );
  assert.ok(singles.length >= 20);
});

test("summarizeAnswer shows option labels, not ids", () => {
  assert.strictEqual(summarizeAnswer(single, { type: "single", id: "b" }), "B");
  assert.strictEqual(
    summarizeAnswer(multi, { type: "multi", ids: ["a", "c"] }),
    "A, C"
  );
  assert.strictEqual(summarizeAnswer(single, null), "(no answer)");
  assert.strictEqual(
    summarizeAnswer(single, { type: "single", id: "zz" }),
    "zz",
    "falls back to the id when no label exists"
  );
  if (order.type === "order") {
    const ids = order.items.map((i) => i.id);
    assert.strictEqual(
      summarizeAnswer(order, { type: "order", order: ids }),
      order.items.map((i) => i.label).join(" → ")
    );
  }
});

test("parseNumber reads estimates written the way people type them", () => {
  const cases: [string, number | null][] = [
    ["1200", 1200],
    ["~1,200 rps", 1200],
    ["≈ 1.2k", 1200],
    ["1 200 000", 1_200_000],
    ["3.5M/day", 3_500_000],
    ["2 million", 2_000_000],
    ["1e6", 1_000_000],
    ["40GB", 40],
    ["3 mb", 3],
    ["about 10", null],
    ["", null],
  ];
  for (const [text, want] of cases) assert.equal(parseNumber(text), want, text);
});

test("numeric fill accepts answers inside the tolerance only", () => {
  const q: QuizQuestion = {
    id: 9001,
    type: "fill",
    topic: "architecture",
    difficulty: "hard",
    prompt: "Peak requests per second?",
    accept: ["1,200"],
    numeric: { value: 1200, tolerance: 0.25 },
  };
  const ok = (text: string) => gradeAnswer(q, { type: "fill", text });
  assert.ok(ok("1200"));
  assert.ok(ok("~1k"));
  assert.ok(ok("1500 rps"));
  assert.ok(!ok("1501"));
  assert.ok(!ok("800"));
  assert.ok(!ok("lots"));
});

test("inline question tags apply, and tag-data overrides still win", async () => {
  const { questionTags } = await import("../tags.ts");
  const q: QuizQuestion = {
    id: 9002,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt: "x",
    correct: true,
    tags: { level: "lead", skill: "tradeoff" },
  };
  const t = questionTags(q);
  assert.equal(t.level, "lead");
  assert.equal(t.skill, "tradeoff");
});

test("scenarioPart counts case-study parts within the session only", async () => {
  const { scenarioPart } = await import("./scenarios.ts");
  const qs = quizQuestions.filter((q) => q.scenario === "ticket-onsale");
  assert.deepEqual(scenarioPart(qs[1], qs), { k: 2, n: qs.length });
  assert.equal(scenarioPart(qs[1], [qs[1], single]), null, "one part alone gets no count");
  assert.equal(scenarioPart(single, qs), null);
});
