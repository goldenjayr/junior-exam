"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

type Item = { slug: string; term: string; short: string; rich: boolean };

export default function GlossarySearch({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? items.filter((i) => i.term.toLowerCase().includes(n) || i.short.toLowerCase().includes(n)) : items;
  }, [q, items]);
  return (
    <div>
      <label className="block">
        <span className="sr-only">Search the glossary</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          type="search"
          placeholder="Search a word, e.g. index, token, race condition"
          className="w-full rounded-xl border border-border bg-card px-4 py-3 text-base"
        />
      </label>
      <p className="mt-2 text-sm text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "term" : "terms"}
      </p>
      <ul className="mt-4 grid gap-2">
        {shown.map((i) => (
          <li key={i.slug}>
            <Link href={`/glossary/${i.slug}`} className="block rounded-xl border border-border bg-card p-4 hover:bg-hover">
              <span className="font-bold">{i.term}</span>
              {i.rich && <span className="ml-2 rounded-full bg-sky-500/15 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">full explainer</span>}
              <span className="mt-1 block max-w-[70ch] text-sm text-muted text-pretty">{i.short}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
