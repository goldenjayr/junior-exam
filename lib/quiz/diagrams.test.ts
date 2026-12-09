import assert from "node:assert/strict";
import test from "node:test";
import { quizDiagramKeys } from "./diagram-keys.ts";

// Every key needs a component (the Record in diagrams.ts enforces that) and every diagram field
// is typed as a key, so `npm run check` catches typos. This only guards against a pasted duplicate.
test("diagram keys are unique", () => {
  assert.equal(new Set(quizDiagramKeys).size, quizDiagramKeys.length);
});
