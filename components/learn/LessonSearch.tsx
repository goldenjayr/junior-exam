"use client";

import Link from "next/link";
import { useState } from "react";
import { domainLabels, levelLabels, levels, type Domain, type Level, type Tags } from "@/lib/tags";
import { useSettings } from "@/lib/use-settings";
import { LearnedDot } from "./progress";

export type SearchItem = { href: string; key: string; title: string; summary: string; track: string; tags: Tags };

const pill = (on: boolean) =>
  `rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
    on ? "bg-foreground text-background" : "border border-border-strong hover:bg-hover"
  }`;

function toggle<T>(set: Set<T>, v: T) {
  const next = new Set(set);
  if (next.has(v)) next.delete(v);
  else next.add(v);
  return next;
}

export function LessonSearch({ items }: { items: SearchItem[] }) {
  const [q, setQ] = useState("");
  const [lv, setLv] = useState<Set<Level>>(new Set());
  const [dm, setDm] = useState<Set<Domain>>(new Set());
  const { settings } = useSettings();
  const needle = q.trim().toLowerCase();
  const filtering = Boolean(needle) || lv.size > 0 || dm.size > 0;
  const domains = [...new Set(items.flatMap((i) => i.tags.domains))].sort();
  const hits = filtering
    ? items.filter(
        (i) =>
          (!needle || (i.title + " " + i.summary + " " + i.track).toLowerCase().includes(needle)) &&
          (lv.size === 0 || lv.has(i.tags.level)) &&
          (dm.size === 0 || i.tags.domains.some((d) => dm.has(d)))
      )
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
      <div className="mt-3 space-y-2">
        <div role="group" aria-label="Filter by level" className="flex gap-3">
          <span className="w-14 shrink-0 pt-1 text-xs font-semibold text-muted">Level</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {levels.map((l) => (
              <button key={l} type="button" aria-pressed={lv.has(l)} onClick={() => setLv((s) => toggle(s, l))} className={pill(lv.has(l))}>
                {levelLabels[l]}
                {settings.myLevel === l && <span className="font-normal"> · you</span>}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Filter by domain" className="flex gap-3">
          <span className="w-14 shrink-0 pt-1 text-xs font-semibold text-muted">Domain</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {domains.map((d) => (
              <button key={d} type="button" aria-pressed={dm.has(d)} onClick={() => setDm((s) => toggle(s, d))} className={pill(dm.has(d))}>
                {domainLabels[d]}
              </button>
            ))}
          </div>
        </div>
      </div>
      {filtering && (
        <p className="mt-4 flex items-center gap-3 text-sm text-muted" aria-live="polite">
          <span>
            {hits.length} {hits.length === 1 ? "concept" : "concepts"}
          </span>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setLv(new Set());
              setDm(new Set());
            }}
            className="font-semibold text-foreground underline underline-offset-2"
          >
            Clear filters
          </button>
        </p>
      )}
      {filtering && (
        <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-card">
          {hits.length === 0 && <li className="p-4 text-sm text-muted">No concepts match.</li>}
          {hits.slice(0, 30).map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="flex items-start justify-between gap-3 p-4 hover:bg-hover">
                <span>
                  <span className="block text-sm font-semibold">{i.title}</span>
                  <span className="block text-xs text-muted">
                    {i.track} · {levelLabels[i.tags.level]} · {i.summary}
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
