import assert from "node:assert/strict";
import test from "node:test";
import { quizQuestions } from "../../lib/quiz/index.ts";
import { pickQuestion, poolFor, record, type History } from "./pick.ts";

const pool = quizQuestions.slice(0, 12);

test("an empty filter means every question; filters narrow by topic and difficulty", () => {
  assert.equal(poolFor(quizQuestions, { topics: [], difficulties: [] }).length, quizQuestions.length);
  const css = poolFor(quizQuestions, { topics: ["css"], difficulties: ["easy"] });
  assert.ok(css.length > 0 && css.every((q) => q.topic === "css" && q.difficulty === "easy"));
});

test("every question is asked once before a correctly answered one repeats", () => {
  let history: History = {};
  for (let i = 0; i < pool.length; i++) history = record(history, pickQuestion(pool, history)!.id, true);
  assert.equal(Object.keys(history).length, pool.length);
  const oldest = pool.find((q) => history[q.id].seq === 1)!;
  assert.equal(pickQuestion(pool, history)!.id, oldest.id);
});

test("a missed question waits for five others, then can come back early", () => {
  let history = record({}, pool[0].id, false);
  for (let i = 1; i <= 4; i++) history = record(history, pool[i].id, true);
  assert.notEqual(pickQuestion(pool, history, () => 0)!.id, pool[0].id);
  history = record(history, pool[5].id, true);
  assert.equal(pickQuestion(pool, history, () => 0)!.id, pool[0].id);
  assert.notEqual(pickQuestion(pool, history, () => 0.9)!.id, pool[0].id);
});

test("an empty pool gives no question", () => assert.equal(pickQuestion([], {}), null));
