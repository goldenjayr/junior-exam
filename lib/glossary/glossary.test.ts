import { test } from "node:test";
import assert from "node:assert/strict";
import { glossary, getEntry } from "./index.ts";
import { harvested } from "./harvested.ts";
import { harvest } from "./harvest.ts";
import { richEntries } from "./entries.ts";
import { glossaryDiagramSlugs } from "./diagrams.ts";
import { quizDiagramKeys } from "../quiz/diagram-keys.ts";
import { segment } from "./match.ts";
import { tracks } from "../learn/index.ts";
import { getLesson } from "../learn/index.ts";

test("harvested terms are up to date (run `npm run glossary`)", () => {
  assert.deepEqual(harvested, harvest(tracks));
});

test("every entry is complete, slugs are unique and links resolve", () => {
  assert.equal(new Set(glossary.map((e) => e.slug)).size, glossary.length);
  for (const e of glossary) {
    assert.match(e.slug, /^[a-z0-9-]+$/, e.term);
    assert.ok(e.short.trim().length > 15, `${e.term} needs a short explanation`);
    for (const r of e.related ?? []) assert.ok(getEntry(r), `${e.term} related → ${r}`);
    for (const k of e.lessons) assert.ok(getLesson(...(k.split("/") as [string, string])), `${e.term} lesson ${k}`);
  }
});

test("rich entries are complete", () => {
  for (const r of richEntries) {
    assert.ok(r.eli5.length > 40 && r.analogy.length > 10, r.term);
  }
});

test("segment links each term once and leaves lowercase acronyms and hyphenated words alone", () => {
  const parts = segment("RLS and RLS again; the rls word; Content-Security-Policy; an idempotent webhook");
  const linked = parts.filter((p) => p.entry).map((p) => p.entry!.slug);
  assert.deepEqual(linked, ["rls", "csp", "idempotent", "webhook"]);
  assert.equal(parts.map((p) => p.text).join(""), "RLS and RLS again; the rls word; Content-Security-Policy; an idempotent webhook");
});

test("longest phrase wins and plurals match", () => {
  assert.equal(segment("a connection pool")[1].entry?.slug, "connection-pool");
  assert.equal(segment("two indexes")[1].entry?.slug, "index");
});

test("glossary diagrams point at real entries and real diagram keys", async () => {
  const { glossaryDiagram } = await import("./diagrams.ts");
  for (const slug of glossaryDiagramSlugs) {
    assert.ok(getEntry(slug), `no glossary entry ${slug}`);
    const d = glossaryDiagram(slug);
    assert.ok(d?.kind === "svg" && (quizDiagramKeys as readonly string[]).includes(d.diagram), slug);
  }
});
