// Run with: npm test
import assert from "node:assert/strict";
import test from "node:test";
import { tracks } from "./learn/index.ts";
import { problems } from "./problems.ts";
import { quizQuestions } from "./quiz/index.ts";
import { DEFAULT_SETTINGS, SETTINGS_KEY, parseSettings, tagsVisible } from "./settings.ts";
import { challengeOverrides, lessonOverrides, questionOverrides } from "./tag-data.ts";
import { challenges } from "./system-design/challenges/index.ts";
import {
  audiences, challengeTags, domainLabels, domains, lessonTags, levelLabels, levels,
  problemTags, questionTags, skillLabels, skills, type Tags,
} from "./tags.ts";

function valid(t: Tags, at: string) {
  assert.ok(levels.includes(t.level), `${at} level`);
  assert.ok(skills.includes(t.skill), `${at} skill`);
  assert.ok(audiences.includes(t.audience), `${at} audience`);
  assert.ok(t.domains.length >= 1, `${at} needs a domain`);
  for (const d of t.domains) assert.ok(domains.includes(d), `${at} domain ${d}`);
  assert.equal(new Set(t.domains).size, t.domains.length, `${at} duplicate domains`);
}

test("every content type resolves to valid tags", () => {
  for (const q of quizQuestions) valid(questionTags(q), `q${q.id}`);
  for (const t of tracks) for (const l of t.lessons) valid(lessonTags(t.slug, l.slug), `${t.slug}/${l.slug}`);
  for (const c of challenges) valid(challengeTags(c), c.id);
  for (const p of problems) valid(problemTags(p), `problem ${p.id}`);
});

test("every override points at something that exists", () => {
  const qIds = new Set(quizQuestions.map((q) => q.id));
  for (const id of Object.keys(questionOverrides)) assert.ok(qIds.has(Number(id)), `no question ${id}`);
  const lessonKeys = new Set(tracks.flatMap((t) => t.lessons.map((l) => `${t.slug}/${l.slug}`)));
  for (const k of Object.keys(lessonOverrides)) assert.ok(lessonKeys.has(k), `no lesson ${k}`);
  const cIds = new Set(challenges.map((c) => c.id));
  for (const id of Object.keys(challengeOverrides)) assert.ok(cIds.has(id), `no challenge ${id}`);
});

test("every label table covers its vocabulary", () => {
  for (const l of levels) assert.ok(levelLabels[l]);
  for (const s of skills) assert.ok(skillLabels[s]);
  for (const d of domains) assert.ok(domainLabels[d]);
});

test("derived defaults: difficulty → level, topic → domain, hotspot → spot-the-flaw", () => {
  const easy = quizQuestions.find((q) => q.difficulty === "easy" && !questionOverrides[q.id] && q.topic === "css")!;
  assert.deepEqual([questionTags(easy).level, questionTags(easy).domains], ["junior", ["frontend"]]);
  const hot = quizQuestions.find((q) => q.type === "hotspot" && !questionOverrides[q.id])!;
  assert.equal(questionTags(hot).skill, "spot-the-flaw");
});

test("explicit overrides win, unset fields keep the default", () => {
  const q = quizQuestions.find((x) => x.id === 406)!;
  const t = questionTags(q);
  assert.deepEqual(t.domains, ["ai-systems", "security", "authn-authz"]);
  assert.equal(t.skill, "spot-the-flaw");
  assert.equal(t.level, "mid", "level still derived from difficulty");
});

test("the platform covers several domains and levels (filters would otherwise be empty)", () => {
  const used = new Set(quizQuestions.flatMap((q) => questionTags(q).domains));
  assert.ok(used.size >= 10, `only ${used.size} domains used`);
  const lv = new Set(quizQuestions.map((q) => questionTags(q).level));
  assert.ok(lv.has("junior") && lv.has("mid") && lv.has("senior"));
});

test("parseSettings sanitises corrupt or hostile storage", () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("not json"), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("[1,2]"), DEFAULT_SETTINGS);
  const s = parseSettings(
    JSON.stringify({ tagMode: "<script>", tagGroups: { level: "yes", skill: true }, myLevel: "god", diagrams: 0, textSize: "huge", reduceMotion: true, extra: 1 })
  );
  assert.equal(s.tagMode, DEFAULT_SETTINGS.tagMode);
  assert.equal(s.tagGroups.level, DEFAULT_SETTINGS.tagGroups.level);
  assert.equal(s.tagGroups.skill, true);
  assert.equal(s.myLevel, null);
  assert.equal(s.diagrams, true);
  assert.equal(s.textSize, "md");
  assert.equal(s.reduceMotion, true);
  assert.ok(!("extra" in s));
  assert.equal(parseSettings(JSON.stringify({ myLevel: "lead" })).myLevel, "lead");
  assert.equal(SETTINGS_KEY, "settings:v1");
});

test("tags never show on an open assessment question", () => {
  for (const mode of ["never", "after", "always"] as const) {
    assert.equal(tagsVisible("assessment", mode, false), false, `assessment open / ${mode}`);
  }
  assert.equal(tagsVisible("assessment", "after", true), true);
  assert.equal(tagsVisible("assessment", "never", true), false);
  assert.equal(tagsVisible("practice", "always", false), true);
  assert.equal(tagsVisible("practice", "after", false), false);
  assert.equal(tagsVisible("practice", "after", true), true);
  assert.equal(tagsVisible("practice", "never", true), false);
});
