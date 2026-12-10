import { test } from "node:test";
import assert from "node:assert/strict";
import { tracks, getLesson, lessonCount } from "./index.ts";
import { getQuizById, quizQuestions, quizTopics } from "../quiz/index.ts";

test("track and lesson slugs are unique and url-safe", () => {
  const trackSlugs = new Set<string>();
  for (const t of tracks) {
    assert.match(t.slug, /^[a-z0-9-]+$/);
    assert.ok(!trackSlugs.has(t.slug), `dup track ${t.slug}`);
    trackSlugs.add(t.slug);
    const lessonSlugs = new Set<string>();
    for (const l of t.lessons) {
      assert.match(l.slug, /^[a-z0-9-]+$/);
      assert.ok(!lessonSlugs.has(l.slug), `dup lesson ${t.slug}/${l.slug}`);
      lessonSlugs.add(l.slug);
    }
  }
  assert.ok(lessonCount >= 35);
});

test("every lesson is complete and its links resolve", () => {
  for (const t of tracks) {
    for (const l of t.lessons) {
      const where = `${t.slug}/${l.slug}`;
      for (const field of ["title", "summary", "idea", "mentalModel", "agentBrief"] as const) {
        assert.ok(l[field].trim().length > 0, `${where} missing ${field}`);
      }
      assert.ok(l.useWhen.length && l.avoidWhen.length && l.tradeoffs.length && l.reviewChecklist.length, `${where} has an empty list`);
      for (const r of l.related ?? []) assert.ok(getLesson(t.slug, r), `${where} related → ${r}`);
      for (const id of l.quizIds ?? []) assert.ok(getQuizById(id), `${where} quiz id ${id}`);
    }
  }
});

test("matrix rows match column count; practice links are internal", () => {
  for (const t of tracks) {
    for (const row of t.matrix?.rows ?? []) assert.equal(row.length, t.matrix!.columns.length, t.slug);
    for (const p of t.practice ?? []) assert.ok(p.href.startsWith("/"), p.href);
  }
});

test("new learn quiz topics are registered with ids 381–422", () => {
  for (const topic of ["rendering", "uiux", "ai", "agentic"] as const) {
    assert.ok(quizTopics.includes(topic));
  }
  const ids = quizQuestions
    .filter((q) => ["rendering", "uiux", "ai", "agentic"].includes(q.topic) && q.id <= 422)
    .map((q) => q.id);
  assert.equal(ids.length, 42);
  assert.equal(Math.min(...ids), 381);
  assert.equal(Math.max(...ids), 422);
  assert.equal(new Set(quizQuestions.map((q) => q.id)).size, quizQuestions.length, "quiz ids unique");
});

test("lesson diagrams point at real lessons", async () => {
  const { lessonDiagramKeys } = await import("./diagrams.ts");
  for (const key of lessonDiagramKeys) {
    const [track, lesson] = key.split("/");
    assert.ok(getLesson(track, lesson), `no lesson ${key}`);
  }
});

test("every question has an Understand page with a topic primer", async () => {
  const { learningForQuestion } = await import("./for-question.ts");
  for (const q of quizQuestions) {
    const l = learningForQuestion(q.id);
    assert.ok(l && l.primer.ideas.length >= 3, `q${q.id} needs a primer`);
  }
});

test("practice quiz links point at real questions and their counts are true", () => {
  for (const t of tracks)
    for (const p of t.practice ?? []) {
      const q = new URL(p.href, "http://x").searchParams.get("q");
      if (!q) continue;
      const ids = q.split(",").map(Number);
      for (const id of ids) assert.ok(getQuizById(id), `${t.slug}: q${id} in "${p.label}"`);
      const n = p.label.match(/\bAll (\d+)\b/)?.[1];
      if (n) assert.equal(ids.length, Number(n), `${t.slug}: "${p.label}" lists ${ids.length} ids`);
      if (/^All \d+ /.test(p.label) && quizTopics.includes(t.slug as never)) {
        const topicIds = quizQuestions.filter((x) => x.topic === t.slug).map((x) => x.id);
        assert.deepEqual([...ids].sort((a, b) => a - b), topicIds.sort((a, b) => a - b), `${t.slug}: "${p.label}" misses topic questions`);
      }
    }
});

test("in-lesson practice uses every linked question once, with the quick check mid-walkthrough", async () => {
  const { lessonPractice } = await import("./practice.ts");
  const rank = { easy: 0, medium: 1, hard: 2 };
  for (const t of tracks)
    for (const l of t.lessons) {
      const p = lessonPractice(l);
      const ids = [...(p.check ? [p.check.id] : []), ...p.quiz.map((q) => q.id)];
      assert.deepEqual([...ids].sort(), [...(l.quizIds ?? [])].sort(), `${t.slug}/${l.slug}`);
      if (!p.check) continue;
      const steps = l.explainer!.steps.length;
      assert.ok(p.checkAfterStep >= 1 && p.checkAfterStep < steps, `${t.slug}/${l.slug} check placement`);
      for (const q of p.quiz) assert.ok(rank[p.check.difficulty] <= rank[q.difficulty], `${t.slug}/${l.slug} check is easiest`);
    }
});
