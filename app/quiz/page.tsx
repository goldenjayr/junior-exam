"use client";
import GlossaryText from "@/components/glossary/GlossaryText";
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getQuizById, parseQuizIds } from "@/lib/quiz/index";
import { correctCount as countCorrect, finishSession, hasAnswerValue, lockAnswer, setAnswer } from "@/lib/quiz/session";
import type { AnswerEntry, AnswerValue, QuizMode, QuizQuestion } from "@/lib/quiz/types";
import QuestionStage from "@/components/quiz/QuestionStage";
import QuizProgress from "@/components/quiz/QuizProgress";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import FeedbackBurst from "@/components/quiz/FeedbackBurst";
import ResultList, { type ResultStatus } from "@/components/quiz/ResultList";
import TimeAttackBar from "@/components/TimeAttackBar";
import FreezeOverlay from "@/components/FreezeOverlay";
import { parseTimeLimit } from "@/lib/time-attack";
import { useTimeAttack } from "@/lib/use-time-attack";
import { parseShuffle, sessionItemOrder } from "@/lib/shuffle";
import { parseCheat } from "@/lib/cheat";
import { tagsVisible } from "@/lib/settings";
import { useSettings } from "@/lib/use-settings";
import { formatCorrectAnswer } from "@/lib/quiz/reveal";
import { withSessionShuffledChoices } from "@/lib/quiz/choice-order";

function parseMode(raw: string | null): QuizMode {
  return raw === "practice" ? "practice" : "assessment";
}

function PracticeResults({
  ref,
  questions,
  answers,
  onReview,
  onRetake,
}: {
  ref: React.Ref<HTMLElement>;
  questions: QuizQuestion[];
  answers: Record<number, AnswerEntry>;
  onReview: (index: number) => void;
  onRetake: () => void;
}) {
  const status = (q: QuizQuestion): ResultStatus =>
    answers[q.id]?.graded?.correct ? "right" : hasAnswerValue(answers[q.id]?.value) ? "missed" : "skipped";
  const right = questions.filter((q) => status(q) === "right").length;
  const missed = questions.filter((q) => status(q) !== "right");
  const total = questions.length;
  const message =
    right === total
      ? "Clean sweep. Come back in a few days and see if it still sticks."
      : right / total >= 0.7
        ? "Nearly there. Retry the misses while they're fresh."
        : "Review the misses first: each one explains the trap. Then retry just those.";
  const retryIds = missed.map((q) => q.id).join(",");

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="results-title"
      className="rounded-2xl border border-border bg-card p-6 outline-none sm:p-8"
    >
      <h2 id="results-title" className="animate-pop text-3xl font-bold tabular-nums">
        {right} of {total} right
      </h2>
      <p className="mt-1 text-pretty text-muted">{message}</p>
      <div className="mt-6">
        <ResultList
          questions={questions}
          status={status}
          action={(q, st) =>
            st !== "right" && (
              <button
                type="button"
                onClick={() => onReview(questions.indexOf(q))}
                className="-my-1 px-1 py-1 font-semibold underline underline-offset-2 hover:text-foreground"
              >
                Review
              </button>
            )
          }
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {missed.length > 0 && (
          // ponytail: a plain untimed practice link; drops shuffle, timer and examiner from the original.
          <a
            href={`/quiz?q=${retryIds}&mode=practice`}
            onClick={() => {
              // A fresh attempt: drop answers saved from an earlier run of the same set.
              try {
                localStorage.removeItem(`quiz-answers:${retryIds}:practice`);
              } catch {}
            }}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95"
          >
            {`Retry the ${missed.length} you didn't get`}
          </a>
        )}
        {missed.length === 0 && (
          <Link
            href="/learn"
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95"
          >
            Pick the next topic
          </Link>
        )}
        <button
          type="button"
          onClick={onRetake}
          className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold transition-transform hover:bg-hover active:scale-95"
        >
          Retake all {total}
        </button>
      </div>
    </section>
  );
}

function QuizPlayer() {
  const searchParams = useSearchParams();
  const mode = parseMode(searchParams.get("mode"));
  const { settings } = useSettings();
  const limitSeconds = parseTimeLimit(searchParams.get("t"));
  const shuffle = parseShuffle(searchParams.get("s"));
  // Answer reveal is a practice aid; an assessment link ignores `?cheat=1`.
  const cheat = mode === "practice" && parseCheat(searchParams.get("cheat"));
  const qParam = searchParams.get("q") ?? "";
  const [attempt, setAttempt] = useState(0);
  const orderSessionKey = `quiz:${qParam}:s=${shuffle ? 1 : 0}:a${attempt}`;

  const sessionQuestions = useMemo(() => {
    const ids = parseQuizIds(searchParams.get("q"));
    if (!ids.length) return [];
    const orderedIds =
      typeof window === "undefined"
        ? ids
        : sessionItemOrder(sessionStorage, orderSessionKey, ids, shuffle);
    return orderedIds
      .map((id) => getQuizById(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q))
      .map((q) =>
        typeof window === "undefined"
          ? q
          : withSessionShuffledChoices(q, sessionStorage, orderSessionKey)
      );
  }, [searchParams, shuffle, orderSessionKey]);

  const storageKey = `quiz-answers:${qParam}:${mode}`;
  const timerSessionId = `quiz:${qParam}`;

  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [answers, setAnswers] = useState<Record<number, AnswerEntry>>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    } catch {
      return {};
    }
  });
  const [applicantName, setApplicantName] = useState("");
  const [submitState, setSubmitState] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const practiceDone =
    mode === "practice" && sessionQuestions.length > 0 && sessionQuestions.every((q) => Boolean(answers[q.id]?.locked));
  // A finished practice run reopens on its results after a reload.
  const [showResults, setShowResults] = useState(practiceDone);
  // Set by Review on the results card, so the question view offers a way straight back.
  const [fromResults, setFromResults] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showResults) resultsRef.current?.focus();
    else if (fromResults) questionRef.current?.focus();
  }, [showResults, fromResults, index]);
  const { remaining, frozen: timeUp, elapsed, resetTimer } = useTimeAttack(
    limitSeconds,
    timerSessionId
  );
  // Once a practice run is finished the clock no longer matters: never cover the results or block review.
  const frozen = timeUp && !practiceDone;

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, storageKey]);

  const question = sessionQuestions[index];

  function lockCurrentIfNeeded(fromIndex: number) {
    const q = sessionQuestions[fromIndex];
    if (q) setAnswers((prev) => lockAnswer(prev, q, mode));
  }

  function goTo(nextIndex: number) {
    if (frozen) return;
    if (nextIndex === index) return;
    lockCurrentIfNeeded(index);
    setShowAnswer(false);
    setIndex(nextIndex);
  }

  function setValue(v: AnswerValue) {
    if (!question || frozen) return;
    setAnswers((prev) => setAnswer(prev, question, v));
  }

  async function submitResults() {
    if (submitState === "sending" || submitState === "sent") return;
    setSubmitState("sending");
    const { answers: finished, results: graded } = finishSession(answers, sessionQuestions);
    setAnswers(finished);

    const timeUsed = elapsed ?? undefined;
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "quiz",
          examiner: searchParams.get("e") ?? undefined,
          applicantName: applicantName.trim() || "Applicant",
          mode,
          timedOut: frozen,
          timeLimitSeconds: limitSeconds ?? undefined,
          timeUsedSeconds: timeUsed,
          cheatUsed: cheat,
          results: graded,
        }),
      });
      setSubmitState(res.ok ? "sent" : "error");
    } catch {
      setSubmitState("error");
    }
  }

  function retakeQuiz() {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
    try {
      sessionStorage.removeItem(`item-order:${orderSessionKey}`);
    } catch {
      /* ignore */
    }
    resetTimer();
    setAnswers({});
    setIndex(0);
    setShowAnswer(false);
    setSubmitState("idle");
    setShowResults(false);
    setFromResults(false);
    setAttempt((n) => n + 1);
  }

  /** Practice only: lock and grade everything, then show the score. */
  function finishPractice() {
    setAnswers((prev) => finishSession(prev, sessionQuestions).answers);
    setShowAnswer(false);
    setShowResults(true);
  }

  if (!sessionQuestions.length) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6 text-center text-muted">
        <div>
          <p className="text-lg font-semibold text-subtle">
            This quiz link has no questions.
          </p>
          <p className="mt-2 text-sm">
            Ask your interviewer for a new link from the Quiz Builder.
          </p>
        </div>
      </main>
    );
  }

  const entry = answers[question.id];
  const locked = Boolean(entry?.locked) || frozen;
  const correctCount = countCorrect(answers, sessionQuestions);
  const answeredFlags = sessionQuestions.map((q) =>
    hasAnswerValue(answers[q.id]?.value)
  );
  const lockedFlags = sessionQuestions.map((q) =>
    Boolean(answers[q.id]?.locked)
  );
  const quizFinished =
    sessionQuestions.length > 0 &&
    (frozen ||
      sessionQuestions.every((q) => Boolean(answers[q.id]?.locked)));

  const retakeButton = quizFinished ? (
    <button
      type="button"
      onClick={retakeQuiz}
      className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold text-subtle transition-transform hover:bg-hover active:scale-95"
    >
      Retake quiz
    </button>
  ) : null;

  const submitControls = (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input
        type="text"
        value={applicantName}
        onChange={(e) => setApplicantName(e.target.value)}
        placeholder="Your name"
        aria-label="Your name"
        className="rounded-lg border border-border-strong bg-card px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-blue-400"
      />
      <button
        type="button"
        onClick={submitResults}
        disabled={submitState === "sending" || submitState === "sent"}
        className={`rounded-lg px-4 py-2 text-sm font-bold text-white transition-transform active:scale-95 disabled:cursor-not-allowed ${
          submitState === "sent"
            ? "bg-green-800"
            : submitState === "error"
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-700 hover:bg-green-800"
        }`}
      >
        {submitState === "sending"
          ? "Sending…"
          : submitState === "sent"
            ? "✓ Results sent"
            : submitState === "error"
              ? "Failed — retry"
              : "Submit Results"}
      </button>
    </div>
  );

  return (
    <main className="min-h-screen bg-background p-6 text-foreground sm:p-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {mode === "practice" ? "Practice quiz" : "Quiz assessment"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {mode === "practice"
                ? "One question at a time. Check your answer anytime, or leave to lock it."
                : "One question at a time. Leaving a question locks your answer."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {limitSeconds != null && remaining != null && !practiceDone && (
              <TimeAttackBar remaining={remaining} limitSeconds={limitSeconds} />
            )}
{!showResults && (
            <div className="rounded-full bg-card px-4 py-2 text-sm font-semibold shadow-sm">
              {mode === "practice"
                ? `${correctCount} correct`
                : `${answeredFlags.filter(Boolean).length} / ${sessionQuestions.length} answered`}
            </div>
            )}
            {!showResults && retakeButton}
            {/* Practice results are for the learner; keep Submit only on an examiner's link. */}
            {!frozen && !(showResults && !searchParams.get("e")) && submitControls}
          </div>
        </header>

        {showResults ? (
          <PracticeResults
            ref={resultsRef}
            questions={sessionQuestions}
            answers={answers}
            onReview={(i) => {
              setShowResults(false);
              setFromResults(true);
              setIndex(i);
            }}
            onRetake={retakeQuiz}
          />
        ) : (
        <>
        <div className="mb-4">
          <QuizProgress
            total={sessionQuestions.length}
            current={index}
            locked={lockedFlags}
            answered={answeredFlags}
            onJump={goTo}
            disabled={frozen}
          />
        </div>

        <div ref={questionRef} tabIndex={-1} className="outline-none">
        <QuestionStage
          tagsVisible={tagsVisible(mode, settings.tagMode, locked)}
          question={question}
          index={index}
          total={sessionQuestions.length}
          session={sessionQuestions}
          value={entry?.value ?? null}
          onChange={setValue}
          disabled={locked}
          showHint={mode === "practice" && !locked}
        />
        </div>

        {cheat && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowAnswer((v) => !v)}
              className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800 transition-transform hover:bg-amber-100 active:scale-95 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200 dark:hover:bg-amber-900"
            >
              {showAnswer ? "Hide answer" : "Show answer"}
            </button>
            {showAnswer && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Correct answer (read-only)
                </p>
                <pre className="whitespace-pre-wrap font-mono text-sm text-foreground">
                  {formatCorrectAnswer(question)}
                </pre>
                {question.explanation && (
                  <p className="mt-3 max-w-[60ch] text-sm text-pretty text-subtle">
                    <GlossaryText text={question.explanation} />
                  </p>
                )}
              </div>
            )}
            {showAnswer && question.explainIllustration && (
              <div className="mt-3">
                <QuizIllustration illustration={question.explainIllustration} bleed="page" />
              </div>
            )}
          </div>
        )}

        {mode === "practice" && entry?.locked && entry.graded && (
          <FeedbackBurst
            correct={entry.graded.correct}
            explanation={question.explanation}
            learnHref={`/understand/${question.id}`}
            correctAnswer={
              entry.graded.correct ? undefined : formatCorrectAnswer(question)
            }
          />
        )}
        {mode === "practice" && entry?.locked && entry.graded && question.explainIllustration && (
          <div className="mt-4">
            <QuizIllustration illustration={question.explainIllustration} bleed="page" />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={frozen || index === 0}
            onClick={() => goTo(index - 1)}
            className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold transition-transform hover:bg-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Back
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {fromResults && index < sessionQuestions.length - 1 && (
              <button
                type="button"
                onClick={() => setShowResults(true)}
                className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold transition-transform hover:bg-hover active:scale-95"
              >
                Back to results
              </button>
            )}
            {mode === "practice" && !entry?.locked && (
              <button
                type="button"
                disabled={
                  frozen || !entry || !hasAnswerValue(entry.value)
                }
                onClick={() => lockCurrentIfNeeded(index)}
                className="rounded-lg border border-blue-300 bg-blue-50 px-5 py-2 text-sm font-bold text-blue-700 transition-transform hover:bg-blue-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Check answer
              </button>
            )}
            {index < sessionQuestions.length - 1 ? (
              <button
                type="button"
                disabled={frozen}
                onClick={() => goTo(index + 1)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>
            ) : mode === "practice" ? (
              <button
                type="button"
                disabled={frozen}
                onClick={finishPractice}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {quizFinished ? "See results" : "Finish quiz"}
              </button>
            ) : mode === "assessment" ? (
              <button
                type="button"
                disabled={frozen || entry?.locked}
                onClick={() => lockCurrentIfNeeded(index)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Lock answer
              </button>
            ) : null}
          </div>
        </div>
        </>
        )}
      </div>

      {frozen && (
        <FreezeOverlay>
          <div className="flex flex-col items-stretch gap-2">
            {submitControls}
            {retakeButton}
          </div>
        </FreezeOverlay>
      )}
    </main>
  );
}

const noop = () => () => {};

export default function QuizPage() {
  // ponytail: the player reads session/localStorage while rendering (shuffle, saved answers),
  // so it renders only in the browser. Prod already prerenders just the fallback; this makes
  // `next dev` match instead of throwing a hydration mismatch.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const fallback = (
    <main className="grid min-h-screen place-items-center bg-background text-sm text-muted-fg">
      Loading quiz…
    </main>
  );
  return mounted ? <Suspense fallback={fallback}><QuizPlayer /></Suspense> : fallback;
}
