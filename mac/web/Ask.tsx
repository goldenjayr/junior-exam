import { useEffect, useRef, useState } from "react";
import FeedbackBurst from "@/components/quiz/FeedbackBurst";
import QuestionStage from "@/components/quiz/QuestionStage";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import { gradeAnswer } from "@/lib/quiz/grade";
import { formatCorrectAnswer } from "@/lib/quiz/reveal";
import { hasAnswerValue } from "@/lib/quiz/session";
import type { AnswerValue, QuizQuestion } from "@/lib/quiz/types";
import { topicLabels } from "./labels";
import { ghostButton, primaryButton } from "./ui";

/** The value after pressing number key `n` (0-based), or null if this question has no such choice. */
function choose(q: QuizQuestion, value: AnswerValue | null, n: number): AnswerValue | null {
  if (q.type === "single" && q.options[n]) return { type: "single", id: q.options[n].id };
  if (q.type === "snippet" && q.snippets[n]) return { type: "snippet", id: q.snippets[n].id };
  if (q.type === "boolean" && n < 2) return { type: "boolean", value: n === 0 };
  if (q.type === "multi" && q.options[n]) {
    const id = q.options[n].id;
    const ids = value?.type === "multi" ? value.ids : [];
    return { type: "multi", ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id] };
  }
  return null;
}

function keyboardTip(q: QuizQuestion, value: AnswerValue | null): string {
  if (q.type === "match") {
    const left = q.left.length - (value?.type === "match" ? Object.keys(value.pairs).length : 0);
    return left ? `${left} left to match` : "Press Return to check";
  }
  if (q.type === "order") return "Drag or use the arrows, then check";
  if (q.type === "boolean") return "Press 1 or 2, then Return";
  const count = q.type === "snippet" ? q.snippets.length : "options" in q ? q.options.length : 0;
  if (count) return `Press 1 to ${count}, then Return`;
  if (q.type === "hotspot") return "Click a line, then press Return";
  return q.type === "fill" || q.type === "output" ? "Type it, then press Return" : "";
}

export default function Ask({
  question,
  missedBefore,
  hidden,
  onAnswered,
  onAnother,
  onClose,
  onSettings,
}: {
  question: QuizQuestion;
  missedBefore: boolean;
  /** Stays mounted behind the settings, so a half-finished answer survives the trip. */
  hidden: boolean;
  onAnswered: (correct: boolean) => void;
  onAnother: () => void;
  onClose: () => void;
  onSettings: () => void;
}) {
  const [value, setValue] = useState<AnswerValue | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const verdict = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const checked = correct !== null;
  const ready =
    hasAnswerValue(value) &&
    !(question.type === "match" && value?.type === "match" && Object.keys(value.pairs).length < question.left.length);

  function check() {
    if (!ready || checked) return;
    const result = gradeAnswer(question, value);
    setCorrect(result);
    onAnswered(result);
  }

  useEffect(() => {
    if (!hidden) (stage.current?.querySelector<HTMLInputElement>("input, textarea") ?? stage.current)?.focus();
  }, [hidden]);

  useEffect(() => {
    if (checked) verdict.current?.scrollIntoView({ block: "nearest" });
  }, [checked]);

  // Keys already in flight must not answer the question as it opens, or dismiss the explanation as it lands.
  const changedAt = useRef(0);
  useEffect(() => {
    changedAt.current = performance.now();
  }, [checked]);

  // "Done" can land right under a double-click on "Check answer".
  function done() {
    if (performance.now() - changedAt.current >= 700) onClose();
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (hidden || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      if (e.repeat && e.key === "Enter") return e.preventDefault();
      if (performance.now() - changedAt.current < 700) return e.preventDefault();
      const target = e.target as HTMLElement;
      if (e.key === "Escape") {
        // An open glossary definition closes itself first.
        if (!document.querySelector("[role=dialog]")) onClose();
        return;
      }
      if (e.key === "Enter") {
        // Return on a focused control belongs to that control, except on a choice already picked.
        // or on a finished match, where the last row clicked still has focus.
        const control = target.closest("button, a, [role=button], [role=link]");
        const settled =
          question.type === "match"
            ? ready && !checked && stage.current?.contains(target) && !stage.current.querySelector("[aria-pressed=true]")
            : control?.matches("[aria-pressed=true]");
        if (control && !settled) return;
        e.preventDefault();
        if (checked) onClose();
        else check();
        return;
      }
      if (checked || target.closest("input, textarea")) return;
      const picked = /^[1-9]$/.test(e.key) ? choose(question, value, Number(e.key) - 1) : null;
      if (picked) setValue(picked);
    };
    // Capture, so this still sees an open definition that the same key is about to close.
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  });

  return (
    <main hidden={hidden}>
      <header className="flex items-center justify-between gap-4 px-6 pt-5 text-sm text-muted">
        <p>
          <span className="font-semibold text-foreground">{topicLabels[question.topic]}</span>, {question.difficulty}
          {missedBefore && !checked ? ". You missed this one before." : ""}
        </p>
        <button type="button" onClick={onSettings} className={`-mr-3 ${ghostButton}`}>
          Settings
        </button>
      </header>

      <div className="px-6 pt-3 pb-6">
        <div ref={stage} tabIndex={-1} className="stage outline-none" data-type={question.type}>
          <QuestionStage bare question={question} index={0} total={1} value={value} onChange={setValue} disabled={checked} />
        </div>
        {checked && (
            <>
              <div ref={verdict} className="scroll-mb-24">
                <FeedbackBurst
                  correct={correct}
                  explanation={question.explanation}
                  correctAnswer={correct ? undefined : formatCorrectAnswer(question)}
                  learnHref={`/understand/${question.id}`}
                />
              </div>
              {question.explainIllustration && (
                <div className="mt-4">
                  <QuizIllustration illustration={question.explainIllustration} />
                </div>
              )}
            </>
        )}
      </div>

      <footer className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-border bg-card px-6 py-4">
        <p className="text-sm text-muted">{checked ? "Press Return to get back to work" : keyboardTip(question, value)}</p>
        <div className="flex shrink-0 items-center gap-2">
          {checked ? (
            <>
              <button type="button" onClick={onAnother} className={ghostButton}>
                Another one
              </button>
              <button type="button" onClick={done} className={primaryButton}>
                Done
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={onClose} className={ghostButton}>
                Not now
              </button>
              <button type="button" onClick={check} disabled={!ready} className={primaryButton}>
                Check answer
              </button>
            </>
          )}
        </div>
      </footer>
    </main>
  );
}
