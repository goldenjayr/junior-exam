import type { ReactNode } from "react";
import GlossaryText from "@/components/glossary/GlossaryText";
import { splitLead } from "@/lib/quiz/prompt";
import type { QuizQuestion } from "@/lib/quiz/types";

export type ResultStatus = "right" | "missed" | "skipped";

/** The question line of a prompt, without its setup or any code. */
const shortQuestion = (q: QuizQuestion) =>
  splitLead(q.prompt.replace(/```[\s\S]*?```/g, "")).question.split("\n")[0];

const mark: Record<ResultStatus, { icon: string; label: string; className: string }> = {
  right: { icon: "✓", label: "Right: ", className: "text-emerald-700 dark:text-emerald-400" },
  missed: { icon: "✕", label: "Missed: ", className: "text-red-700 dark:text-red-400" },
  skipped: { icon: "–", label: "Skipped: ", className: "text-muted" },
};

/** One line per question with a right / missed / skipped mark and an optional action. */
export default function ResultList({
  questions,
  status,
  action,
}: {
  questions: QuizQuestion[];
  status: (q: QuizQuestion) => ResultStatus;
  action?: (q: QuizQuestion, s: ResultStatus) => ReactNode;
}) {
  return (
    <ul className="space-y-2 text-sm">
      {questions.map((q) => {
        const s = status(q);
        const m = mark[s];
        const extra = action?.(q, s);
        return (
          <li key={q.id} className="flex gap-2">
            <span aria-hidden className={`w-3 shrink-0 font-bold ${m.className}`}>
              {m.icon}
            </span>
            <span className="min-w-0 flex-1 text-pretty">
              <span className="sr-only">{m.label}</span>
              <GlossaryText text={shortQuestion(q)} />
              {extra && <> {extra}</>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
