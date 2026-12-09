"use client";
import type { AnswerValue, Labeled } from "@/lib/quiz/types";

export default function SingleChoice({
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
  const selected = value?.type === "single" ? value.id : null;
  return (
    <div className="grid gap-2">
      {options.map((o) => {
        const on = selected === o.id;
        return (
          <button
            key={o.id}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => onChange({ type: "single", id: o.id })}
            className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all active:scale-[0.99] disabled:cursor-not-allowed ${
              on
                ? "border-blue-400 bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-100"
                : "border-border bg-card hover:border-border-strong hover:bg-hover"
            }`}
          >
            {/* Plain text: a glossary term here would be a control inside the answer button. */}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
