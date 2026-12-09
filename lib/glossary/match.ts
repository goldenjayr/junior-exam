import { glossary } from "./index.ts";
import type { GlossaryEntry } from "./types.ts";

export type TextPart = { text: string; entry?: GlossaryEntry };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Acronyms like RLS or JWT match only in capitals, so "rls" in prose is left alone. */
const isAcronym = (s: string) => s.length <= 5 && s === s.toUpperCase() && /[A-Z]/.test(s);

/** `exactText` set means the hit counts only when written with exactly that capitalisation. */
type Surface = { entry: GlossaryEntry; exactText?: string };
const surfaces = new Map<string, Surface[]>();
const add = (text: string, entry: GlossaryEntry, exactText?: string) => {
  const key = text.toLowerCase();
  const list = surfaces.get(key) ?? [];
  if (!list.some((s) => s.entry === entry && s.exactText === exactText)) list.push({ entry, exactText });
  surfaces.set(key, list);
  return key;
};

const keys = new Set<string>();
for (const e of glossary) {
  if (!e.autoLink) continue;
  for (const t of [e.term, ...e.aliases]) keys.add(add(t, e, isAcronym(t) ? t : undefined));
  for (const t of e.exact) keys.add(add(t, e, t));
}

// Longest first, so "Row Level Security" wins over "Security".
const alternation = [...keys].sort((a, b) => b.length - a.length).map(escape).join("|");
const source = `(?<![\\w-])(${alternation})(?:s|es)?(?![\\w-])`;

function lookup(raw: string): GlossaryEntry | undefined {
  const tries = [raw, raw.replace(/es$/i, ""), raw.replace(/s$/i, "")];
  for (const t of tries) {
    const list = surfaces.get(t.toLowerCase());
    const hit = list?.find((s) => s.exactText === undefined || s.exactText === t);
    if (hit) return hit.entry;
  }
  return undefined;
}

/**
 * Splits text into plain runs and glossary hits. Each term is linked once per call, so a
 * paragraph that repeats a word is not covered in underlines.
 */
export function segment(text: string): TextPart[] {
  const re = new RegExp(source, "gi");
  const seen = new Set<string>();
  const parts: TextPart[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const entry = lookup(m[0]);
    if (!entry || seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    if (m.index! > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ text: m[0], entry });
    last = m.index! + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts.length ? parts : [{ text }];
}
