import assert from "node:assert/strict";
import test from "node:test";
import { getQuizById } from "./index.ts";
import { correctCount, finishSession, hasAnswerValue, lockAnswer, setAnswer, type Answers } from "./session.ts";
import type { AnswerValue, QuizQuestion } from "./types.ts";

const q = getQuizById(1)!;
assert.equal(q.type, "single", "these tests assume q1 is single choice");
type Single = Extract<QuizQuestion, { type: "single" }>;
const right = (x: QuizQuestion): AnswerValue => ({ type: "single", id: (x as Single).correctId });
const wrong = (x: QuizQuestion): AnswerValue => ({ type: "single", id: (x as Single).options.find((o) => o.id !== (x as Single).correctId)!.id });

test("blank answers do not count as answered", () => {
  assert.equal(hasAnswerValue(null), false);
  assert.equal(hasAnswerValue({ type: "fill", text: "   " }), false);
  assert.equal(hasAnswerValue({ type: "multi", ids: [] }), false);
  assert.equal(hasAnswerValue({ type: "boolean", value: false }), true);
});

test("practice grades on leaving; assessment locks but hides the result", () => {
  const a = setAnswer({}, q, right(q));
  assert.deepEqual(lockAnswer(a, q, "practice")[q.id], { value: right(q), locked: true, graded: { correct: true } });
  const assessed = lockAnswer(a, q, "assessment")[q.id];
  assert.equal(assessed.locked, true);
  assert.equal(assessed.graded, undefined);
});

test("leaving an unanswered question does not lock it", () => {
  const a: Answers = {};
  assert.equal(lockAnswer(a, q, "practice"), a);
});

test("a locked answer cannot be changed", () => {
  const locked = lockAnswer(setAnswer({}, q, right(q)), q, "practice");
  assert.equal(setAnswer(locked, q, wrong(q)), locked);
});

test("finishing grades every question once, unanswered as wrong", () => {
  const q2 = getQuizById(2)!;
  const { answers, results } = finishSession(setAnswer({}, q, right(q)), [q, q2]);
  assert.deepEqual(results.map((r) => [r.id, r.correct]), [[q.id, true], [q2.id, false]]);
  assert.ok(answers[q2.id].locked);
  assert.equal(correctCount(answers, [q, q2]), 1);
});

test("every question has a readable correct answer", async () => {
  const { formatCorrectAnswer } = await import("./reveal.ts");
  const { quizQuestions } = await import("./index.ts");
  for (const x of quizQuestions) {
    const shown = formatCorrectAnswer(x);
    assert.ok(typeof shown === "string" && shown.trim().length > 0, `q${x.id}`);
  }
});
