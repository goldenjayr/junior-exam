"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import QuestionStage from "@/components/quiz/QuestionStage";
import FeedbackBurst from "@/components/quiz/FeedbackBurst";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import { correctCount, hasAnswerValue, lockAnswer, setAnswer, type Answers } from "@/lib/quiz/session";
import { formatCorrectAnswer } from "@/lib/quiz/reveal";
import { splitLead } from "@/lib/quiz/prompt";
import GlossaryText from "@/components/glossary/GlossaryText";
import { withSessionShuffledChoices } from "@/lib/quiz/choice-order";
import type { QuizQuestion } from "@/lib/quiz/types";

/**
 * Practice questions answered right inside a lesson: one at a time, checked on demand, with the
 * explanation shown in place. Nothing is saved; reloading starts over.
 */
// ponytail: in-memory only; persist per-question history when spaced review is built.
const noop = () => () => {};

/** The question line of a prompt, without its setup or any code, for the score list. */
const shortQuestion = (q: QuizQuestion) => splitLead(q.prompt.replace(/```[\s\S]*?```/g, "")).question.split("\n")[0];

export function LessonQuiz({
  questions: given,
  fullQuizHref,
  continueHref,
}: {
  questions: QuizQuestion[];
  fullQuizHref?: string;
  /** For a single quick check: where "Keep reading" goes once it is answered. */
  continueHref?: string;
}) {
  // Browser only, like the quiz page: choice and order shuffles are random, so a server render
  // would not match the client's.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const questions = useMemo(
    () => (mounted ? given.map((q) => withSessionShuffledChoices(q, sessionStorage, "lesson")) : given),
    [mounted, given]
  );
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // A wrong quick check hides the answer until asked, so Try again is recall, not copying.
  const [revealed, setRevealed] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // After Next, See your score or Try again, put focus on the new content so keyboard and screen
  // reader users land on it. Not on first render, which would steal focus from the page.
  useEffect(() => {
    if (moved.current) top.current?.focus();
  }, [index, done, attempt]);

  const show = (next: () => void) => {
    moved.current = true;
    next();
  };
  const restart = () =>
    show(() => {
      setAnswers({});
      setIndex(0);
      setDone(false);
      setAttempt((n) => n + 1);
      setRevealed(false);
    });
  const secondary =
    "rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold transition-transform hover:bg-hover active:scale-95";

  if (!mounted) return <div className="min-h-64 rounded-2xl border border-border bg-card" aria-hidden />;

  const q = questions[index];
  const entry = answers[q.id];
  const last = index === questions.length - 1;
  const many = questions.length > 1;
  const held = !many && entry?.graded && !entry.graded.correct && !revealed;

  if (done) {
    const right = correctCount(answers, questions);
    return (
      <div ref={top} tabIndex={-1} className="rounded-2xl border border-border bg-card p-6 outline-none" role="status">
        <p className="text-lg font-bold">
          {right} of {questions.length} right
        </p>
        <p className="mt-1 text-sm text-pretty text-muted">
          {right === questions.length
            ? "All correct. Come back in a few days and try again: remembering it later is what counts."
            : "Open the ones you missed to see why, then try again."}
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {questions.map((x) => {
            const ok = Boolean(answers[x.id]?.graded?.correct);
            return (
              <li key={x.id} className="flex gap-2">
                <span aria-hidden className={`font-bold ${ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}`}>
                  {ok ? "✓" : "✕"}
                </span>
                <span className="min-w-0 flex-1 text-pretty">
                  <span className="sr-only">{ok ? "Right: " : "Missed: "}</span>
                  <GlossaryText text={shortQuestion(x)} />
                  {!ok && (
                    <>
                      {" "}
                      <a href={`/understand/${x.id}`} target="_blank" rel="noopener" className="font-semibold underline underline-offset-2 hover:text-foreground">
                        See why<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={restart} className={secondary}>
            Try again
          </button>
          {fullQuizHref && (
            <a href={fullQuizHref} className="rounded-lg px-4 py-2 text-sm font-bold text-muted hover:bg-hover hover:text-foreground">
              Open as a full practice quiz
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={top} tabIndex={-1} className="outline-none">
      <QuestionStage
        key={`${q.id}:${attempt}`}
        bare={!many}
        question={q}
        index={index}
        total={questions.length}
        session={questions}
        value={entry?.value ?? null}
        onChange={(v) => setAnswers((a) => setAnswer(a, q, v))}
        disabled={entry?.locked}
        showHint={!entry?.locked}
        tagsVisible={false}
      />

      {held && (
        <p role="status" className="mt-4 border-l-2 border-red-500 pl-3 text-sm">
          <span className="font-bold">Not quite.</span> Try again, or show the answer and why.
        </p>
      )}
      {entry?.graded && !held && (
        <>
          <FeedbackBurst
            correct={entry.graded.correct}
            explanation={q.explanation}
            correctAnswer={entry.graded.correct ? undefined : formatCorrectAnswer(q)}
          />
          {q.explainIllustration && (
            <div className="mt-4">
              <QuizIllustration illustration={q.explainIllustration} bleed="card" />
            </div>
          )}
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        {!entry?.locked ? (
          <>
            {q.type === "order" && !hasAnswerValue(entry?.value) && (
              <p className="mr-auto text-sm text-muted">Move at least one item to answer.</p>
            )}
            <button
              type="button"
              disabled={!hasAnswerValue(entry?.value)}
              onClick={() => setAnswers((a) => lockAnswer(a, q, "practice"))}
              className="rounded-lg border border-blue-300 bg-blue-50 px-5 py-2 text-sm font-bold text-blue-700 transition-transform hover:bg-blue-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-200 dark:hover:bg-blue-900"
            >
              Check answer
            </button>
          </>
        ) : many && !last ? (
          <button
            type="button"
            onClick={() => show(() => setIndex((i) => i + 1))}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95"
          >
            Next question
          </button>
        ) : many ? (
          <button
            type="button"
            onClick={() => show(() => setDone(true))}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95"
          >
            See your score
          </button>
        ) : (
          <>
            {held && (
              <button type="button" onClick={restart} className={held ? "rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95" : secondary}>
                Try again
              </button>
            )}
            {held && (
              <button type="button" onClick={() => setRevealed(true)} className={secondary}>
                Show answer
              </button>
            )}
            {continueHref && !held && (
              <a
                href={continueHref}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95"
              >
                Keep reading
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
