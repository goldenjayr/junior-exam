"use client";
import type { AnswerValue, Labeled } from "@/lib/quiz/types";

export default function MultiChoice({
  options,
  value,
  onChange,
  disabled,
}: {
  options: Labeled[];
  value: AnswerValue | null;
  onChange: (v: AnswerValue) => void;
  disabled?: boolean;
}) {
  const selected = new Set(value?.type === "multi" ? value.ids : []);
  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange({ type: "multi", ids: [...next] });
  }
  return (
    <div className="grid gap-2">
      <p className="text-xs font-semibold text-muted">Select all that apply</p>
      {options.map((o) => {
        const on = selected.has(o.id);
        return (
          <button
            key={o.id}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => toggle(o.id)}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all disabled:cursor-not-allowed ${
              on
                ? "border-blue-400 bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-100"
                : "border-border bg-card hover:border-border-strong"
            }`}
          >
            <span
              aria-hidden
              className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[11px] ${
                on
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-border-strong bg-card"
              }`}
            >
              {on ? "✓" : ""}
            </span>
            {/* Plain text: a glossary term here would be a control inside the answer button. */}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
