"use client";

import Link from "next/link";
import { useState } from "react";
import { LearnedDot } from "./progress";

export type SearchItem = { href: string; key: string; title: string; summary: string; track: string };

export function LessonSearch({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const hits = needle
    ? items.filter((i) => (i.title + " " + i.summary + " " + i.track).toLowerCase().includes(needle))
    : [];

  return (
    <div>
      <label htmlFor="lesson-search" className="text-sm font-semibold">
        Search concepts
      </label>
      <input
        id="lesson-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ISR, RAG, hydration, idempotency…"
        className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
      />
      {needle && (
        <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card" aria-live="polite">
          {hits.length === 0 && <li className="p-4 text-sm text-muted">No concepts match “{q}”.</li>}
          {hits.slice(0, 12).map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="flex items-start justify-between gap-3 p-4 hover:bg-hover">
                <span>
                  <span className="block text-sm font-semibold">{i.title}</span>
                  <span className="block text-xs text-muted">
                    {i.track} · {i.summary}
                  </span>
                </span>
                <LearnedDot id={i.key} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
