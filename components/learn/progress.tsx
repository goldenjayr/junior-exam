"use client";

import { useSyncExternalStore } from "react";

// ponytail: per-device progress in localStorage; move to a DB when the platform gets accounts.
const KEY = "learn:done";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cache.raw) {
    let value = EMPTY;
    try {
      const parsed = JSON.parse(raw ?? "[]");
      if (Array.isArray(parsed)) value = parsed.filter((x) => typeof x === "string");
    } catch {}
    cache = { raw, value };
  }
  return cache.value;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

export function useLearned() {
  const done = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = (key: string) => {
    const next = done.includes(key) ? done.filter((k) => k !== key) : [...done, key];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((fn) => fn());
  };
  return { done, toggle };
}

export function LearnedToggle({ id }: { id: string }) {
  const { done, toggle } = useLearned();
  const on = done.includes(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggle(id)}
      className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
        on
          ? "border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
          : "border-border hover:bg-hover"
      }`}
    >
      {on ? "✓ Learned" : "Mark as learned"}
    </button>
  );
}

/** "3 / 8 learned" with a thin bar. Pass the lesson keys to count. */
export function ProgressMeter({ ids, label = "learned" }: { ids: string[]; label?: string }) {
  const { done } = useLearned();
  const n = ids.filter((id) => done.includes(id)).length;
  const pct = ids.length ? Math.round((n / ids.length) * 100) : 0;
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-muted">
        <span>
          {n} / {ids.length} {label}
        </span>
        <span>{pct}%</span>
      </div>
      <div
        className="mt-1 h-1.5 overflow-hidden rounded-full bg-chip"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${n} of ${ids.length} ${label}`}
      >
        <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function LearnedDot({ id }: { id: string }) {
  const { done } = useLearned();
  return done.includes(id) ? (
    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400" aria-label="Learned">
      ✓
    </span>
  ) : null;
}
