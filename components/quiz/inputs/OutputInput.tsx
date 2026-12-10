"use client";
import type { AnswerValue } from "@/lib/quiz/types";

export default function OutputInput({
  code,
  value,
  onChange,
  disabled,
}: {
  code: string;
  value: AnswerValue | null;
  onChange: (v: AnswerValue) => void;
  disabled?: boolean;
}) {
  const text = value?.type === "output" ? value.text : "";
  return (
    <div className="grid gap-3">
      <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-sm leading-relaxed text-slate-100">
        {code}
      </pre>
      <input
        type="text"
        value={text}
        disabled={disabled}
        placeholder="What does this output?"
        aria-label="Program output"
        maxLength={500}
        onChange={(e) => onChange({ type: "output", text: e.target.value })}
        className="w-full rounded-xl border border-border-strong bg-card px-4 py-3 font-mono text-sm outline-none placeholder:text-muted-fg focus:border-blue-400 disabled:cursor-not-allowed disabled:bg-card-muted"
      />
    </div>
  );
}
