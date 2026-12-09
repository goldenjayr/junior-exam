import type { Track } from "../learn/types.ts";
import type { Harvested } from "./types.ts";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** A term we can find in running text: starts with a letter, no slashes or bare punctuation. */
const matchable = (s: string) => /^[A-Za-z][A-Za-z0-9 _.\-'()]*$/.test(s) && s.length >= 3;

/** Collects every "Jargon, decoded" term from the learn tracks into one list, merging repeats. */
export function harvest(tracks: Track[]): Harvested[] {
  const bySlug = new Map<string, Harvested>();
  for (const t of tracks)
    for (const l of t.lessons)
      for (const j of l.explainer?.jargon ?? []) {
        const raw = j.term.replace(/`/g, "").trim();
        const m = raw.match(/^(.+?)\s*\((.+)\)$/);
        const term = m ? m[1].trim() : raw;
        const aliases = m && matchable(m[2].trim()) ? [m[2].trim()] : [];
        if (!matchable(term)) continue;
        const slug = slugify(term);
        if (!slug) continue;
        const at = `${t.slug}/${l.slug}`;
        const have = bySlug.get(slug);
        if (have) {
          if (!have.lessons.includes(at)) have.lessons.push(at);
          for (const a of aliases) if (!have.aliases.includes(a)) have.aliases.push(a);
        } else bySlug.set(slug, { term, aliases, short: j.plain, lessons: [at] });
      }
  return [...bySlug.values()].sort((a, b) => a.term.localeCompare(b.term));
}
