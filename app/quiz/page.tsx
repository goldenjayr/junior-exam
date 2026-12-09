"use client";
import GlossaryText from "@/components/glossary/GlossaryText";
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  quizQuestions,
  parseQuizIds,
} from "@/lib/quiz/index";
import { gradeAnswer, summarizeAnswer } from "@/lib/quiz/grade";
import type { AnswerEntry, AnswerValue, QuizMode } from "@/lib/quiz/types";
import QuestionStage from "@/components/quiz/QuestionStage";
import QuizProgress from "@/components/quiz/QuizProgress";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import FeedbackBurst from "@/components/quiz/FeedbackBurst";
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

function hasAnswerValue(v: AnswerValue | null | undefined): boolean {
  if (!v) return false;
  switch (v.type) {
    case "single":
    case "snippet":
      return Boolean(v.id);
    case "multi":
      return v.ids.length > 0;
    case "boolean":
      return typeof v.value === "boolean";
    case "fill":
    case "output":
      return v.text.trim().length > 0;
    case "order":
      return v.order.length > 0;
    case "match":
      return Object.keys(v.pairs).length > 0;
    case "hotspot":
      return Boolean(v.regionId);
    default:
      return false;
  }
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
    const byId = new Map(quizQuestions.map((q) => [q.id, q]));
    const orderedIds =
      typeof window === "undefined"
        ? ids
        : sessionItemOrder(sessionStorage, orderSessionKey, ids, shuffle);
    return orderedIds
      .map((id) => byId.get(id))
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
  const { remaining, frozen, elapsed, resetTimer } = useTimeAttack(
    limitSeconds,
    timerSessionId
  );

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, storageKey]);

  const question = sessionQuestions[index];

  function lockCurrentIfNeeded(fromIndex: number) {
    const q = sessionQuestions[fromIndex];
    if (!q) return;
    setAnswers((prev) => {
      const entry = prev[q.id];
      if (!entry || entry.locked || !hasAnswerValue(entry.value)) return prev;
      const correct = gradeAnswer(q, entry.value);
      return {
        ...prev,
        [q.id]: {
          ...entry,
          locked: true,
          graded:
            mode === "practice" ? { correct } : entry.graded,
        },
      };
    });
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
    setAnswers((prev) => {
      const entry = prev[question.id];
      if (entry?.locked) return prev;
      return {
        ...prev,
        [question.id]: { value: v, locked: false },
      };
    });
  }

  async function submitResults() {
    if (submitState === "sending" || submitState === "sent") return;
    setSubmitState("sending");
    // Snapshot + lock current answer synchronously for grading
    const snapshot: Record<number, AnswerEntry> = { ...answers };
    const current = sessionQuestions[index];
    if (current) {
      const entry = snapshot[current.id];
      if (entry && !entry.locked && hasAnswerValue(entry.value)) {
        snapshot[current.id] = {
          ...entry,
          locked: true,
          graded:
            mode === "practice"
              ? { correct: gradeAnswer(current, entry.value) }
              : entry.graded,
        };
      }
    }

    const graded = sessionQuestions.map((q) => {
      const entry = snapshot[q.id];
      const value = entry?.value ?? null;
      const correct = gradeAnswer(q, value);
      return {
        id: q.id,
        prompt: q.prompt,
        topic: q.topic,
        difficulty: q.difficulty,
        type: q.type,
        correct,
        answer: summarizeAnswer(q, value),
        explanation: q.explanation,
      };
    });

    setAnswers(() => {
      const next: Record<number, AnswerEntry> = { ...snapshot };
      for (const q of sessionQuestions) {
        const entry = next[q.id] ?? { value: null, locked: true };
        next[q.id] = {
          value: entry.value,
          locked: true,
          graded: { correct: gradeAnswer(q, entry.value) },
        };
      }
      return next;
    });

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
    setAttempt((n) => n + 1);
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
  const correctCount = sessionQuestions.filter(
    (q) => answers[q.id]?.graded?.correct
  ).length;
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
            {limitSeconds != null && remaining != null && (
              <TimeAttackBar remaining={remaining} limitSeconds={limitSeconds} />
            )}
            <div className="rounded-full bg-card px-4 py-2 text-sm font-semibold shadow-sm">
              {mode === "practice"
                ? `${correctCount} correct`
                : `${answeredFlags.filter(Boolean).length} / ${sessionQuestions.length} answered`}
            </div>
            {retakeButton}
            {!frozen && submitControls}
          </div>
        </header>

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
                <QuizIllustration illustration={question.explainIllustration} bleed />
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
            <QuizIllustration illustration={question.explainIllustration} bleed />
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
