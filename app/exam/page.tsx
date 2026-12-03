"use client";
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { problems, parseProblemIds, type Problem } from "@/lib/problems";
import { formatValue, type RunResult } from "@/lib/runner";
import {
  callLabel,
  editorLanguageFor,
  runAny,
} from "@/lib/exam-dispatch";
import CodeEditor from "@/components/CodeEditor";
import TimeAttackBar from "@/components/TimeAttackBar";
import FreezeOverlay from "@/components/FreezeOverlay";
import { parseTimeLimit } from "@/lib/time-attack";
import { useTimeAttack } from "@/lib/use-time-attack";
import { parseShuffle, sessionItemOrder } from "@/lib/shuffle";
import { parseCheat } from "@/lib/cheat";
import { getExamSolution } from "@/lib/exam-solutions";
import { schemaSqlForProblem } from "@/lib/sql-schema";

const statusLabel: Record<string, string> = {
  passed: "Passed",
  failed: "Failed",
  error: "Error",
};

const statusBadge: Record<string, string> = {
  passed: "bg-green-100 text-green-700",
  failed: "bg-amber-100 text-amber-700",
  error: "bg-red-100 text-red-700",
};

function Exam() {
  const searchParams = useSearchParams();
  const shuffle = parseShuffle(searchParams.get("s"));
  const cheat = parseCheat(searchParams.get("cheat"));
  const limitSeconds = parseTimeLimit(searchParams.get("t"));
  const pParam = searchParams.get("p") ?? "all";
  const orderSessionKey = `exam:${pParam}:s=${shuffle ? 1 : 0}`;

  const examProblems = useMemo<Problem[]>(() => {
    const rawP = searchParams.get("p");
    const ids = parseProblemIds(rawP);
    const byId = new Map(problems.map((p) => [p.id, p]));
    // Only a missing `p` means "whole bank"; a `p` with no valid ids is an
    // empty exam (rendered as the "no problems" state below).
    const baseIds = rawP == null ? problems.map((p) => p.id) : ids;
    const orderedIds =
      typeof window === "undefined"
        ? baseIds
        : sessionItemOrder(sessionStorage, orderSessionKey, baseIds, shuffle);
    return orderedIds
      .map((id) => byId.get(id))
      .filter((p): p is Problem => Boolean(p));
  }, [searchParams, shuffle, orderSessionKey]);

  const [selectedId, setSelectedId] = useState(examProblems[0]?.id);

  // ponytail: localStorage so a refresh doesn't wipe the applicant's work.
  // Read synchronously in the initializer — this component only runs in the
  // browser (the Suspense fallback is what gets prerendered), and a
  // post-mount restore effect would repaint the editor and flicker.
  const storageKey = `exam-answers:${pParam}`;
  const [answers, setAnswers] = useState<Record<number, string>>(() => {
    let saved: Record<number, string> = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    } catch {}
    return {
      ...Object.fromEntries(examProblems.map((p) => [p.id, p.starterCode])),
      ...saved,
    };
  });
  const [results, setResults] = useState<Record<number, RunResult>>({});
  const [running, setRunning] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [applicantName, setApplicantName] = useState("");
  const [submitState, setSubmitState] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const timerSessionId = `exam:${pParam}`;
  const { remaining, frozen, elapsed, resetTimer } = useTimeAttack(
    limitSeconds,
    timerSessionId
  );

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, storageKey]);

  function resetExam() {
    if (
      !window.confirm(
        "Reset this exam? All saved code, progress, and the timer will be cleared."
      )
    ) {
      return;
    }
    const starters = Object.fromEntries(
      examProblems.map((p) => [p.id, p.starterCode])
    );
    setAnswers(starters);
    localStorage.removeItem(storageKey);
    setResults({});
    setShowAnswer(false);
    setSubmitState("idle");
    setSelectedId(examProblems[0]?.id);
    resetTimer();
  }

  async function submitResults() {
    if (submitState === "sending" || submitState === "sent") return;
    // Mark sending before re-running tests so a second click can't double-submit.
    setSubmitState("sending");
    const timeUsed = elapsed ?? undefined;
    try {
      const entries: [number, RunResult][] = await Promise.all(
        examProblems.map(
          async (p): Promise<[number, RunResult]> => [
            p.id,
            await runAny(p, answers[p.id] ?? p.starterCode),
          ]
        )
      );
      setResults(Object.fromEntries(entries));

      // Email the report to the examiner.
      const graded = new Map(entries);
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "exam",
          examiner: searchParams.get("e") ?? undefined,
          applicantName: applicantName.trim() || "Applicant",
          timedOut: frozen,
          timeLimitSeconds: limitSeconds ?? undefined,
          timeUsedSeconds: timeUsed,
          // ponytail: the exam has no practice/assessment split, so `?cheat=1`
          // stays candidate-controlled; we only flag it to the examiner.
          cheatUsed: cheat,
          results: examProblems.map((p) => {
            const r = graded.get(p.id)!;
            const correctness = r.tests.filter((t) => t.test.maxMs == null);
            return {
              title: p.title,
              difficulty: p.difficulty,
              status: r.status,
              passed: correctness.filter((t) => t.passed).length,
              total: correctness.length || r.tests.length,
              efficiency: r.efficiency,
              code: answers[p.id] ?? p.starterCode,
              error: r.error,
            };
          }),
        }),
      });
      setSubmitState(res.ok ? "sent" : "error");
    } catch {
      setSubmitState("error");
    }
  }

  const problem = examProblems.find((p) => p.id === selectedId);
  if (!problem) {
    return (
      <main className="grid min-h-screen place-items-center text-muted">
        This exam link contains no problems. Ask your interviewer for a new
        link.
      </main>
    );
  }

  const code = answers[problem.id] ?? problem.starterCode;
  const schemaSql = schemaSqlForProblem(problem);
  const result = results[problem.id];
  const passedCount = examProblems.filter(
    (p) => results[p.id]?.status === "passed"
  ).length;

  return (
    <main className="min-h-screen bg-background p-6 text-foreground sm:p-8">
      <div className="animate-fade-up mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Junior JavaScript Assessment
            </p>
            <h1 className="text-3xl font-bold">JavaScript Fundamentals</h1>
            <p className="mt-1 text-muted">
              Complete each function, then run the tests to check your
              solution.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {limitSeconds != null && remaining != null && (
              <TimeAttackBar remaining={remaining} limitSeconds={limitSeconds} />
            )}
            <div className="rounded-full bg-card px-4 py-2 text-sm font-semibold shadow-sm">
              {passedCount} / {examProblems.length} solved
            </div>
            <input
              type="text"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="rounded-lg border border-border-strong bg-card px-3 py-2 text-sm outline-none focus:border-blue-400"
            />
            <button
              type="button"
              onClick={resetExam}
              className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold transition-transform hover:bg-hover active:scale-95"
            >
              Reset all
            </button>
            <button
              type="button"
              onClick={submitResults}
              disabled={submitState === "sending" || submitState === "sent"}
              className={`rounded-lg px-4 py-2 text-sm font-bold text-white transition-transform active:scale-95 disabled:cursor-not-allowed ${
                submitState === "sent"
                  ? "bg-green-700"
                  : submitState === "error"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-green-600 hover:bg-green-700"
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
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-border bg-card p-4">
            <h2 className="mb-3 px-2 text-sm font-bold">Problems</h2>
            <div className="flex flex-col gap-1">
              {examProblems.map((p, index) => {
                const status = results[p.id]?.status;
                const selected = p.id === selectedId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={frozen}
                    onClick={() => {
                      setShowAnswer(false);
                      setSelectedId(p.id);
                    }}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
                      selected
                        ? "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950"
                        : "border-transparent hover:bg-hover"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        status === "passed"
                          ? "bg-green-100 text-green-700"
                          : "bg-background text-subtle"
                      }`}
                    >
                      {status === "passed" ? "✓" : index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {p.title}
                      </span>
                      <span className="text-xs text-muted">
                        {status ? statusLabel[status] : "Not attempted"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section key={problem.id} className="animate-fade-up rounded-2xl border border-border bg-card p-6 sm:p-7">
            <div className="border-b border-border pb-5">
              <span
                className={`mb-2 inline-block rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                  {
                    easy: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
                    medium: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300",
                    hard: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
                  }[problem.difficulty]
                }`}
              >
                {problem.difficulty} · {problem.category}
              </span>
              <h2 className="text-2xl font-bold">{problem.title}</h2>
              <p className="mt-2 leading-relaxed text-subtle">
                {problem.instructions}
              </p>
            </div>

            {schemaSql && (
              <div className="mt-5 rounded-xl border border-border bg-card-muted p-4">
                <h3 className="text-sm font-bold">Schema</h3>
                <p className="mt-1 text-xs text-muted">
                  Table definitions available for this problem. Test data varies
                  per case.
                </p>
                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-md bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">
                  {schemaSql}
                </pre>
              </div>
            )}

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between gap-4">
                <h3 className="text-sm font-bold">Your Code</h3>
                <div className="flex gap-2">
                  {running && problem.kind === "sql" && (
                    <span className="self-center text-xs text-muted">
                      Starting Postgres…
                    </span>
                  )}
                  {running && problem.kind === "python" && (
                    <span className="self-center text-xs text-muted">
                      Starting Python…
                    </span>
                  )}
                  {cheat && (
                    <button
                      type="button"
                      onClick={() => setShowAnswer((v) => !v)}
                      className="rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950 px-4 py-2 text-sm font-bold text-amber-800 transition-transform hover:bg-amber-100 active:scale-95"
                    >
                      {showAnswer ? "Hide answer" : "Show answer"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={frozen}
                    onClick={() => {
                      setAnswers((a) => ({
                        ...a,
                        [problem.id]: problem.starterCode,
                      }));
                      setResults((r) => {
                        const next = { ...r };
                        delete next[problem.id];
                        return next;
                      });
                    }}
                    className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold transition-transform hover:bg-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={frozen || running}
                    onClick={async () => {
                      setRunning(true);
                      try {
                        const result = await runAny(problem, code);
                        setResults((r) => ({ ...r, [problem.id]: result }));
                      } catch (error) {
                        setResults((r) => ({
                          ...r,
                          [problem.id]: {
                            status: "error",
                            tests: [],
                            error:
                              error instanceof Error
                                ? error.message
                                : String(error),
                            efficiency: "na",
                          },
                        }));
                      } finally {
                        setRunning(false);
                      }
                    }}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition-transform hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Run Tests
                  </button>
                </div>
              </div>
              {cheat && showAnswer && (
                <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950 p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                    Official answer (read-only)
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-foreground">
                    {getExamSolution(problem.id) ??
                      "No solution available for this problem."}
                  </pre>
                </div>
              )}
              <CodeEditor
                value={code}
                readOnly={frozen}
                language={editorLanguageFor(problem)}
                onChange={(value) =>
                  setAnswers((a) => ({ ...a, [problem.id]: value }))
                }
              />
            </div>

            <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-border bg-card-muted p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  Test Cases
                  <span className="rounded-full bg-chip px-2 py-0.5 text-[11px] font-bold text-subtle">
                    {problem.tests.length}
                  </span>
                </h3>
                <div className="mt-3 flex flex-col gap-2">
                  {problem.tests.map((t, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border bg-card p-3"
                    >
                      <p className="font-sans text-[11px] font-semibold text-muted-fg">
                        Case {i + 1}
                        {typeof t.maxMs === "number" && (
                          <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700">
                            Performance ≤{t.maxMs}ms
                          </span>
                        )}
                      </p>
                      <div className="mt-2 flex flex-col gap-2">
                        <div>
                          <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-muted-fg">
                            Input
                          </p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded-md bg-card-muted p-2 font-mono text-xs text-subtle">
                            {callLabel(problem, t)}
                          </pre>
                        </div>
                        <div>
                          <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-muted-fg">
                            Expected
                          </p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded-md bg-card-muted p-2 font-mono text-xs text-foreground">
                            {typeof t.maxMs === "number" &&
                            Array.isArray(t.expected) &&
                            t.expected.length > 12
                              ? `[…${t.expected.length} items]`
                              : formatValue(t.expected)}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card-muted p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold">
                    Test Results
                    {result && result.tests.length > 0 && (
                      <span className="rounded-full bg-chip px-2 py-0.5 text-[11px] font-bold text-subtle">
                        {
                          result.tests.filter(
                            (t) => t.test.maxMs == null && t.passed
                          ).length
                        }
                        /
                        {
                          result.tests.filter((t) => t.test.maxMs == null)
                            .length || result.tests.length
                        }
                      </span>
                    )}
                  </h3>
                  {result && (
                    <span
                      className={`animate-pop rounded-full px-2.5 py-1 text-xs font-bold ${statusBadge[result.status]}`}
                    >
                      {statusLabel[result.status]}
                    </span>
                  )}
                </div>

                {result?.status === "passed" &&
                  result.efficiency === "slow" && (
                    <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950 px-3 py-2 text-sm text-amber-800">
                      Correct, but slow on large inputs — efficiency needs work.
                    </p>
                  )}

                {!result && (
                  <div className="mt-3 grid min-h-32 place-items-center rounded-lg border border-dashed border-border-strong text-sm text-muted-fg">
                    Run the tests to see your results here.
                  </div>
                )}

                {result?.error && (
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950 p-3 font-mono text-sm text-red-700">
                    {result.error}
                  </pre>
                )}

                <div className="mt-3 flex flex-col gap-2">
                  {result?.tests.map((t, i) => {
                    const isPerfSlow =
                      Boolean(t.performanceFailed) &&
                      typeof t.test.maxMs === "number" &&
                      typeof t.durationMs === "number" &&
                      t.durationMs > t.test.maxMs;
                    const rowClass = t.passed
                      ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950"
                      : isPerfSlow
                        ? "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950"
                        : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950";
                    const markClass = t.passed
                      ? "bg-green-600"
                      : isPerfSlow
                        ? "bg-amber-500"
                        : "bg-red-600";
                    return (
                      <div
                        key={i}
                        style={{ animationDelay: `${i * 60}ms` }}
                        className={`animate-fade-up rounded-lg border p-3 text-sm ${rowClass}`}
                      >
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`grid h-4 w-4 shrink-0 translate-y-0.5 place-items-center rounded-full text-[10px] font-bold text-white ${markClass}`}
                          >
                            {t.passed ? "✓" : isPerfSlow ? "!" : "✗"}
                          </span>
                          <pre className="min-w-0 flex-1 whitespace-pre-wrap font-mono text-xs text-subtle">
                            {callLabel(problem, t.test)}
                          </pre>
                        </div>
                        {isPerfSlow && (
                          <p className="mt-2 font-sans text-xs text-amber-800">
                            Over budget: {Math.round(t.durationMs!)}ms /{" "}
                            {t.test.maxMs}ms
                          </p>
                        )}
                        {!t.passed && !isPerfSlow && (
                          <div className="mt-2 grid gap-2 font-mono text-xs sm:grid-cols-2">
                            <div>
                              <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-muted">
                                Expected
                              </p>
                              <pre className="overflow-x-auto whitespace-pre-wrap">
                                {formatValue(t.test.expected)}
                              </pre>
                            </div>
                            <div>
                              <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-muted">
                                {t.error ? "Error" : "Received"}
                              </p>
                              <pre
                                className={`overflow-x-auto whitespace-pre-wrap ${t.error ? "text-red-700" : ""}`}
                              >
                                {t.error ?? formatValue(t.actual)}
                              </pre>
                            </div>
                          </div>
                        )}
                        {t.logs && t.logs.length > 0 && (
                          <div className="mt-2">
                            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-muted">
                              Console
                            </p>
                            <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-slate-900 p-2 font-mono text-[11px] leading-relaxed text-slate-100">
                              {t.logs.join("\n")}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {frozen && (
        <FreezeOverlay>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center">
            <input
              type="text"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder="Your name"
              aria-label="Your name"
              className="rounded-lg border border-border-strong bg-card px-3 py-2 text-sm outline-none focus:border-blue-400"
            />
            <button
              type="button"
              onClick={resetExam}
              className="rounded-lg border border-border-strong bg-card px-4 py-2 text-sm font-bold hover:bg-hover"
            >
              Reset all
            </button>
            <button
              type="button"
              onClick={submitResults}
              disabled={submitState === "sending" || submitState === "sent"}
              className={`rounded-lg px-4 py-2 text-sm font-bold text-white ${
                submitState === "sent"
                  ? "bg-green-700"
                  : submitState === "error"
                    ? "bg-red-600"
                    : "bg-green-600 hover:bg-green-700"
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
        </FreezeOverlay>
      )}
    </main>
  );
}

const noop = () => () => {};

export default function ExamPage() {
  // ponytail: Exam reads session/localStorage while rendering, so it renders only in the
  // browser. Prod already prerenders just the fallback; this keeps `next dev` from a hydration mismatch.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const fallback = (
    <main className="grid min-h-screen place-items-center bg-background text-sm text-muted-fg">
      Loading exam…
    </main>
  );
  return mounted ? <Suspense fallback={fallback}><Exam /></Suspense> : fallback;
}
