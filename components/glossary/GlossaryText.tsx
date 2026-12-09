"use client";
import { useEffect, useRef, useState } from "react";
import { segment } from "@/lib/glossary/match";
import type { GlossaryEntry } from "@/lib/glossary/types";

const open = (slug: string) => window.open(`/glossary/${slug}`, "_blank", "noopener");

function Term({ entry, children }: { entry: GlossaryEntry; children: string }) {
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!shown) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setShown(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShown(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [shown]);

  // A span, not a button: terms also sit inside answer buttons, and buttons cannot nest.
  const act = (e: { stopPropagation(): void; preventDefault(): void }, fn: () => void) => {
    e.stopPropagation();
    e.preventDefault();
    fn();
  };

  return (
    <span ref={ref} className="relative inline">
      <span
        role="button"
        tabIndex={0}
        aria-expanded={shown}
        aria-label={`What is ${entry.term}?`}
        onClick={(e) => act(e, () => setShown((v) => !v))}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && act(e, () => setShown((v) => !v))}
        className="cursor-help underline decoration-sky-500 decoration-dotted decoration-2 underline-offset-4 hover:bg-sky-500/10 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-sky-500"
      >
        {children}
      </span>
      {shown && (
        <span
          role="dialog"
          aria-label={entry.term}
          className="fixed inset-x-3 bottom-3 z-50 block cursor-auto whitespace-normal rounded-2xl border border-border bg-card p-4 text-left text-sm font-normal normal-case leading-relaxed tracking-normal text-foreground shadow-xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-80"
        >
          <span className="block text-xs font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">{entry.term}</span>
          <span className="mt-1 block text-pretty">{entry.short}</span>
          <span
            role="link"
            tabIndex={0}
            onClick={(e) => act(e, () => open(entry.slug))}
            onKeyDown={(e) => e.key === "Enter" && act(e, () => open(entry.slug))}
            className="mt-3 inline-block cursor-pointer rounded-lg bg-foreground px-3 py-1.5 text-xs font-bold text-background hover:opacity-90"
          >
            Explain it simply ↗
          </span>
        </span>
      )}
    </span>
  );
}

/** Text with glossary words made clickable. Plain strings only; code stays untouched. */
export default function GlossaryText({ text }: { text: string }) {
  return (
    <>
      {segment(text).map((p, i) =>
        p.entry ? (
          <Term key={i} entry={p.entry}>
            {p.text}
          </Term>
        ) : (
          p.text
        )
      )}
    </>
  );
}
