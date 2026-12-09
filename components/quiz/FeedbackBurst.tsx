"use client";
import GlossaryText from "@/components/glossary/GlossaryText";

export default function FeedbackBurst({
  correct,
  explanation,
  correctAnswer,
  learnHref,
}: {
  correct: boolean;
  explanation?: string;
  correctAnswer?: string;
  /** Opens the beginner "Understand this" page for the question. */
  learnHref?: string;
}) {
  return (
    <div
      className={`animate-pop mt-4 rounded-xl border px-4 py-3 text-sm ${
        correct
          ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950 text-green-800 dark:bg-green-950 dark:text-green-200"
          : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950 text-red-800 dark:bg-red-950 dark:text-red-200"
      }`}
      role="status"
    >
      <p className="font-bold">{correct ? "Correct!" : "Not quite"}</p>
      {!correct && correctAnswer && (
        <p className="mt-1">
          <span className="font-semibold">Answer: </span>
          <span className="whitespace-pre-wrap font-mono">{correctAnswer}</span>
        </p>
      )}
      {explanation && <p className="mt-1 max-w-[60ch] leading-relaxed text-pretty opacity-90"><GlossaryText text={explanation} /></p>}
      {learnHref && (
        <a
          href={learnHref}
          target="_blank"
          rel="noopener"
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-current/30 bg-background/60 px-3 py-1.5 text-sm font-bold text-foreground transition-transform hover:bg-background active:scale-95"
        >
          <span aria-hidden>💡</span> Understand this properly <span aria-hidden>↗</span>
        </a>
      )}
    </div>
  );
}
