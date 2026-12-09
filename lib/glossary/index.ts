import { richEntries } from "./entries.ts";
import { moreEntries } from "./entries-more.ts";
import { harvested } from "./harvested.ts";
import { slugify } from "./harvest.ts";
import type { GlossaryEntry } from "./types.ts";

/** Everyday words that are also lesson jargon. Underlining them in quiz text would be noise. */
const generic = new Set([
  ...("agent decision brief context constraint stale slice plan compound test evidence diff dependency merge hook scale document tool " +
    "component state key render commit global module identity reference theme tag none inline ring cascade hierarchy contrast " +
    "proximity padding margin placeholder validation pending effect runtime edge failure fault convention revert formatter blocking " +
    "timeout pipeline artifact container kernel streaming handoff passage chunk rubric metering binding chain drain tick compile mutate " +
    "shallow partition isolation consistency availability retention bottleneck relation select include token worker happy " +
    "bind burst cursor group map memo never peer this undefined finally typeof track shell spread spring inert grain jank easing drift " +
    "setter provider unit mock").split(" "),
  // Phrases are listed whole: splitting them on spaces would stoplist the wrong things.
  "top level",
  "root cause",
  "pull request",
]);

/** One stoplist for harvested and hand-written entries alike. */
const linkable = (term: string, underline = true) => underline && !generic.has(term.toLowerCase());

const byTerm = new Map<string, GlossaryEntry>();

for (const h of harvested) {
  const slug = slugify(h.term);
  byTerm.set(slug, {
    slug,
    term: h.term,
    aliases: h.aliases,
    exact: [],
    short: h.short,
    lessons: h.lessons,
    autoLink: linkable(h.term),
  });
}

for (const r of [...richEntries, ...moreEntries]) {
  const slug = slugify(r.term);
  const lessonsFrom = [...(byTerm.get(slug)?.lessons ?? [])];
  byTerm.set(slug, {
    slug,
    term: r.term,
    aliases: r.aliases ?? [],
    exact: r.exact ?? [],
    short: r.short,
    eli5: r.eli5,
    analogy: r.analogy,
    example: r.example,
    mistakes: r.mistakes,
    related: (r.related ?? []).map(slugify),
    lessons: lessonsFrom,
    autoLink: linkable(r.term, r.underline !== false),
  });
}

export const glossary: GlossaryEntry[] = [...byTerm.values()].sort((a, b) => a.term.localeCompare(b.term));

export function getEntry(slug: string): GlossaryEntry | undefined {
  return byTerm.get(slug);
}

export { slugify };
