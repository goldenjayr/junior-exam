// Run with: npm test
import assert from "node:assert";
import test from "node:test";
import { parseQuizPrompt, questionLine } from "./prompt.ts";

test("parseQuizPrompt returns plain text when no fences", () => {
  assert.deepStrictEqual(parseQuizPrompt("Just a question?"), [
    { type: "text", text: "Just a question?" },
  ]);
});

test("parseQuizPrompt extracts a fenced code block", () => {
  const prompt =
    'Order the logs.\n\n```js\nconsole.log("S");\nsetTimeout(() => {}, 0);\n```';
  const parts = parseQuizPrompt(prompt);
  assert.strictEqual(parts.length, 2);
  assert.deepStrictEqual(parts[0], {
    type: "text",
    text: "Order the logs.\n\n",
  });
  assert.strictEqual(parts[1]?.type, "code");
  if (parts[1]?.type === "code") {
    assert.strictEqual(parts[1].lang, "js");
    assert.strictEqual(parts[1].code, 'console.log("S");\nsetTimeout(() => {}, 0);');
  }
});

test("splitLead keeps the last paragraph as the question", async () => {
  const { splitLead, bulletItems } = await import("./prompt.ts");
  assert.deepStrictEqual(splitLead("Just a question?"), { context: [], question: "Just a question?" });
  const s = splitLead("A shop runs 6 servers.\n\n- 20 connections each\n- 40 ms per query\n\nWhat runs out first?");
  assert.deepStrictEqual(s.question, "What runs out first?");
  assert.deepStrictEqual(bulletItems(s.context[1]), ["20 connections each", "40 ms per query"]);
  assert.strictEqual(bulletItems(s.context[0]), null);
});

test("questionLine keeps only the final question, past scenario and code", () => {
  assert.equal(questionLine("Short question?"), "Short question?");
  assert.equal(questionLine("A service runs 500 workers.\n\n- one\n- two\n\nWhat stops it?"), "What stops it?");
  assert.equal(questionLine("Look:\n```js\nx()\n```\nWhy does it fail?"), "Why does it fail?");
});
