// Run with: npm test — structural checks every quiz question must pass.
import assert from "node:assert/strict";
import test from "node:test";
import { quizDiagramKeys } from "./diagram-keys.ts";
import { quizQuestions } from "./index.ts";
import { combinePresets, quizPresets as presets } from "./presets.ts";
import { explainDiagrams } from "./explain-diagrams.ts";
import { parseNumber } from "./grade.ts";
import { scenarios } from "./scenarios.ts";
import { tracks } from "../learn/index.ts";

const ids = new Set(quizQuestions.map((q) => q.id));
const uniq = (xs: string[]) => new Set(xs).size === xs.length;

test("question ids are unique", () => {
  assert.equal(ids.size, quizQuestions.length);
});

test("every explain diagram targets a real question, once", () => {
  for (const id of explainDiagrams.keys()) assert.ok(ids.has(id), `explain diagram for missing q${id}`);
});

test("every preset and learn-track quiz id exists", () => {
  for (const p of presets) for (const id of p.ids) assert.ok(ids.has(id), `preset ${p.name}: ${id}`);
  for (const t of tracks)
    for (const l of t.lessons)
      for (const id of l.quizIds ?? []) assert.ok(ids.has(id), `${t.slug}/${l.slug}: ${id}`);
});

test("every question is answerable and explained", () => {
  const failures: string[] = [];
  for (const q of quizQuestions) {
    try {
      checkQuestion(q);
    } catch (e) {
      failures.push((e as Error).message);
    }
  }
  assert.deepEqual(failures, []);
});

function checkQuestion(q: (typeof quizQuestions)[number]) {
  {
    const at = `q${q.id}`;
    assert.ok(q.prompt.trim().length > 10, `${at} prompt`);
    assert.ok((q.explanation ?? "").trim().length > 20, `${at} needs an explanation`);
    switch (q.type) {
      case "single":
      case "multi": {
        const optIds = q.options.map((o) => o.id);
        assert.ok(q.options.length >= 3, `${at} needs ≥3 options`);
        assert.ok(uniq(optIds), `${at} duplicate option ids`);
        assert.ok(uniq(q.options.map((o) => o.label.trim().toLowerCase())), `${at} duplicate labels`);
        for (const o of q.options)
          assert.ok(!/\b(all|none) of the above\b/i.test(o.label), `${at} "all/none of the above"`);
        if (q.type === "single") assert.ok(optIds.includes(q.correctId), `${at} correctId`);
        else {
          assert.ok(q.correctIds.length >= 1 && uniq(q.correctIds), `${at} correctIds`);
          for (const id of q.correctIds) assert.ok(optIds.includes(id), `${at} correctIds ${id}`);
        }
        break;
      }
      case "snippet":
        assert.ok(q.snippets.length >= 2 && uniq(q.snippets.map((s) => s.id)), `${at} snippets`);
        assert.ok(q.snippets.some((s) => s.id === q.correctId), `${at} correctId`);
        break;
      case "fill":
      case "output":
        assert.ok(q.accept.length >= 1 && q.accept.every((a) => a.trim()), `${at} accept`);
        break;
      case "order": {
        const itemIds = q.items.map((i) => i.id);
        assert.ok(itemIds.length >= 3 && uniq(itemIds), `${at} items`);
        assert.deepEqual([...q.correctOrder].sort(), [...itemIds].sort(), `${at} correctOrder`);
        break;
      }
      case "match": {
        const left = q.left.map((l) => l.id);
        const right = q.right.map((r) => r.id);
        assert.deepEqual(Object.keys(q.pairs).sort(), [...left].sort(), `${at} pairs cover left`);
        for (const r of Object.values(q.pairs)) assert.ok(right.includes(r), `${at} pair → ${r}`);
        break;
      }
      case "hotspot": {
        const lines = q.code.replace(/\n$/, "").split("\n").length;
        assert.ok(q.regions.some((r) => r.id === q.correctRegionId), `${at} correctRegionId`);
        for (const r of q.regions)
          assert.ok(1 <= r.startLine && r.startLine <= r.endLine && r.endLine <= lines, `${at} region ${r.id} lines`);
        break;
      }
    }
    for (const ill of [q.illustration, q.explainIllustration]) {
      if (ill?.kind === "svg")
        assert.ok((quizDiagramKeys as readonly string[]).includes(ill.diagram), `${at} diagram ${ill.diagram}`);
      if (ill) assert.ok(ill.alt.trim().length > 0, `${at} alt`);
    }
  }
}

test("case-study questions name a real scenario and sit together, in id order", () => {
  for (const key of Object.keys(scenarios)) {
    const qs = quizQuestions.filter((q) => q.scenario === key).map((q) => q.id).sort((a, b) => a - b);
    for (let i = 1; i < qs.length; i++) assert.equal(qs[i], qs[i - 1] + 1, `scenario ${key} ids not consecutive`);
  }
  for (const q of quizQuestions)
    if (q.scenario) assert.ok(scenarios[q.scenario], `q${q.id}: unknown scenario ${q.scenario}`);
});

test("estimation answers: canonical text parses to the target, tolerance is sane", () => {
  for (const q of quizQuestions) {
    if (q.type !== "fill" || !q.numeric) continue;
    const { value, tolerance } = q.numeric;
    assert.ok(tolerance > 0 && tolerance <= 0.5, `q${q.id}: tolerance ${tolerance}`);
    const shown = parseNumber(q.accept[0]);
    assert.ok(shown !== null && Math.abs(shown - value) <= tolerance * Math.abs(value), `q${q.id}: accept[0] "${q.accept[0]}" off target`);
  }
});

test("combining presets keeps each question once", () => {
  const [a, b] = [presets.find((p) => p.name === "System Design Basics")!, presets.find((p) => p.name === "Platform Blitz")!];
  const { ids, overlap } = combinePresets([a, b]);
  assert.equal(ids.length, new Set([...a.ids, ...b.ids]).size);
  assert.equal(ids.length + overlap, a.ids.length + b.ids.length);
  assert.ok(overlap > 0, "these two presets share questions");
});
