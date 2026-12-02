// Run with: npm test
import assert from "node:assert";
import test from "node:test";
import {
  parseTimeLimit,
  remainingSeconds,
  clampMinutes,
  minutesToSeconds,
  formatClock,
  readStoredClock,
  timeAttackStorageKey,
} from "./time-attack.ts";

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(k),
    setItem: (k, v) => void m.set(k, String(v)),
  };
}

test("parseTimeLimit parses positive int seconds", () => {
  assert.strictEqual(parseTimeLimit("900"), 900);
});

test("parseTimeLimit rejects empty, zero, negative, non-numeric", () => {
  assert.strictEqual(parseTimeLimit(null), null);
  assert.strictEqual(parseTimeLimit(""), null);
  assert.strictEqual(parseTimeLimit("0"), null);
  assert.strictEqual(parseTimeLimit("-5"), null);
  assert.strictEqual(parseTimeLimit("abc"), null);
});

test("clampMinutes clamps 1..180", () => {
  assert.strictEqual(clampMinutes(0), 1);
  assert.strictEqual(clampMinutes(200), 180);
  assert.strictEqual(clampMinutes(15), 15);
});

test("remainingSeconds computes floor remaining", () => {
  const startedAt = 1_000_000;
  const now = 1_000_000 + 10_000;
  assert.strictEqual(remainingSeconds(startedAt, 60, now), 50);
});

test("remainingSeconds never goes below 0", () => {
  assert.strictEqual(remainingSeconds(0, 10, 50_000), 0);
});

test("minutesToSeconds converts", () => {
  assert.strictEqual(minutesToSeconds(15), 900);
});

test("formatClock pads mm:ss", () => {
  assert.strictEqual(formatClock(65), "01:05");
  assert.strictEqual(formatClock(0), "00:00");
});

test("readStoredClock keeps the first startedAt across reads (new tab / refresh)", () => {
  const storage = memoryStorage();
  const first = readStoredClock(storage, "exam:1,2", 1_000);
  const again = readStoredClock(storage, "exam:1,2", 99_000);
  assert.strictEqual(first.startedAt, 1_000);
  assert.strictEqual(again.startedAt, 1_000);
});

test("changing the limit does not restart the clock; remaining uses the new limit", () => {
  const storage = memoryStorage();
  const { startedAt } = readStoredClock(storage, "quiz:5", 0);
  // Candidate edits t=600 -> t=6000 after 700s: still started at 0.
  const later = readStoredClock(storage, "quiz:5", 700_000);
  assert.strictEqual(later.startedAt, startedAt);
  assert.strictEqual(remainingSeconds(later.startedAt, 600, 700_000), 0);
  assert.strictEqual(remainingSeconds(later.startedAt, 6000, 700_000), 5300);
});

test("readStoredClock replaces corrupt entries", () => {
  const storage = memoryStorage();
  storage.setItem(timeAttackStorageKey("x"), "{not json");
  assert.strictEqual(readStoredClock(storage, "x", 42).startedAt, 42);
});
