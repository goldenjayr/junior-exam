"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Challenge, DesignGraph, ValidationResult } from "@/lib/system-design/types";
import { runValidation } from "@/lib/system-design/validate";
import { clearDraft, loadDraft, saveDraft } from "@/lib/system-design/serialize";
import {
  getReferenceSolution,
  SOLUTION_LEVEL_LABELS,
  type SolutionLevel,
} from "@/lib/system-design/solutions";
import { whyForComponent } from "@/lib/system-design/explanations";
import { useTimeAttack } from "@/lib/use-time-attack";
import { parseTimeLimit } from "@/lib/time-attack";
import TimeAttackBar from "@/components/TimeAttackBar";
import FreezeOverlay from "@/components/FreezeOverlay";
import ComponentPalette from "./ComponentPalette";
import DesignCanvas, { type CanvasAddFn } from "./DesignCanvas";
import { aiReviewPrompt, markdownReport } from "@/lib/system-design/report";
import ChallengeBrief from "./ChallengeBrief";
import ValidatorPanel from "./ValidatorPanel";
import FeedbackStrip from "./FeedbackStrip";
import BuilderHeader from "./BuilderHeader";
import { AnswerExplainProvider } from "./AnswerExplainDialog";

const emptyGraph = (): DesignGraph => ({ nodes: [], edges: [] });

export default function BuilderShell({
  challenge,
  mode,
  examiner,
  timeLimitParam,
  cheat = false,
}: {
  challenge: Challenge;
  mode: "practice" | "challenge";
  examiner: string;
  timeLimitParam: string | null;
  cheat?: boolean;
}) {
  const limitSeconds =
    mode === "challenge" ? parseTimeLimit(timeLimitParam) : null;
  const sessionId = `sd:${challenge.id}:${mode}`;
  const { remaining, frozen, elapsed } = useTimeAttack(limitSeconds, sessionId);
  // Timed challenges keep a separate draft so a practice canvas (or a revealed answer)
  // never pre-fills an assessment.
  const draftId = mode === "challenge" ? `${challenge.id}:challenge` : challenge.id;
  const addRef = useRef<CanvasAddFn | null>(null);
  const [drawer, setDrawer] = useState<"palette" | "brief" | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Client-only component (the play page gates on mount and keys it by challenge+mode),
  // so the saved draft can be read synchronously.
  const [seed, setSeed] = useState<DesignGraph>(() => loadDraft(draftId) ?? emptyGraph());
  const [graph, setGraph] = useState<DesignGraph>(seed);
  const [canvasKey, setCanvasKey] = useState(0);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const hintBudget = Math.min(3, challenge.hardRequirements.length);
  const [hintsLeft, setHintsLeft] = useState(hintBudget);
  const [revealedHints, setRevealedHints] = useState<string[]>([]);
  const [showConstraints, setShowConstraints] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [nodeAnnotate, setNodeAnnotate] = useState<{
    whyFor: (componentId: string) => string;
    levelLabel?: string;
  } | null>(null);
  const skipInvalidateRef = useRef(true);

  const onGraphChange = useCallback((g: DesignGraph) => {
    setGraph((prev) => {
      if (skipInvalidateRef.current) {
        skipInvalidateRef.current = false;
        return g;
      }
      const prevSig = [
        ...prev.nodes.map((n) => `${n.id}:${n.componentId}`),
        ...prev.edges.map((e) => `${e.id}:${e.source}->${e.target}`),
      ].join("|");
      const nextSig = [
        ...g.nodes.map((n) => `${n.id}:${n.componentId}`),
        ...g.edges.map((e) => `${e.id}:${e.source}->${e.target}`),
      ].join("|");
      if (prevSig !== nextSig) {
        queueMicrotask(() => setResult(null));
      }
      return g;
    });
  }, []);

  // Autosave drafts (debounced lightly via effect)
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveDraft(draftId, graph);
    }, 400);
    return () => window.clearTimeout(id);
  }, [draftId, graph]);

  function handleValidate() {
    const v = runValidation(graph, challenge);
    setResult(v);
  }

  function handleClear() {
    if (!confirm("Clear the canvas? This cannot be undone.")) return;
    const g = emptyGraph();
    setSeed(g);
    setGraph(g);
    setResult(null);
    setCanvasKey((k) => k + 1);
    clearDraft(draftId);
    setNodeAnnotate(null);
  }

  function handleShowAnswer(level: SolutionLevel) {
    const solution = getReferenceSolution(challenge.id, level);
    if (!solution) return;
    if (
      graph.nodes.length > 0 &&
      !confirm(
        `Replace your canvas with the ${level} reference design?`
      )
    ) {
      return;
    }
    skipInvalidateRef.current = true;
    setSeed(solution);
    setGraph(solution);
    setCanvasKey((k) => k + 1);
    setResult(runValidation(solution, challenge));
    setNodeAnnotate({
      whyFor: (componentId) => whyForComponent(challenge.id, componentId),
      levelLabel: SOLUTION_LEVEL_LABELS[level],
    });
    saveDraft(draftId, solution);
  }

  function handleSave() {
    saveDraft(draftId, graph);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1500);
  }

  const currentResult = () => {
    const v = result ?? runValidation(graph, challenge);
    if (!result) setResult(v);
    return v;
  };

  // Hint ladder: prefer requirements the current design actually fails.
  function revealHint() {
    if (hintsLeft <= 0) return;
    const v = runValidation(graph, challenge);
    const failing = new Set(v.hard.filter((h) => !h.passed).map((h) => h.id));
    const pool = challenge.hardRequirements.filter((r) => !revealedHints.includes(r.id));
    const next = pool.find((r) => failing.has(r.id)) ?? pool[0];
    if (!next) {
      setHintsLeft(0);
      return;
    }
    setRevealedHints((h) => [...h, next.id]);
    setHintsLeft((n) => n - 1);
  }

  async function handleSubmit() {
    let v = result;
    if (!v) {
      v = runValidation(graph, challenge);
      setResult(v);
    }
    if (submitted) return;
    const applicantName = name.trim() || "Applicant";
    setSubmitting(true);
    setSubmitMsg(null);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "system-design",
          examiner,
          applicantName,
          timedOut: frozen,
          timeLimitSeconds: limitSeconds ?? undefined,
          timeUsedSeconds: elapsed ?? undefined,
          mode: mode === "practice" ? "practice" : "assessment",
          cheatUsed: cheat,
          results: [
            {
              challengeId: challenge.id,
              challengeTitle: challenge.title,
              difficulty: challenge.difficulty,
              hardPassed: v.hardPassed,
              hardTotal: v.hardTotal,
              softScore: v.softScore,
              requirements: v.hard.map((h) => ({
                label: h.label,
                passed: h.passed,
              })),
              dimensions: v.dimensions.map((d) => ({
                dimension: d.dimension,
                score: d.score,
              })),
              bottlenecks: v.bottlenecks,
              componentsUsed: [
                ...new Set(graph.nodes.map((n) => n.componentId)),
              ],
              edgeCount: graph.edges.length,
              // Full design so the examiner sees it and the server can re-score it.
              graph,
            },
          ],
        }),
      });
      if (!res.ok) {
        setSubmitMsg("Submit failed — check email config or try again.");
      } else {
        setSubmitted(true);
        setSubmitMsg("Design submitted to examiner.");
      }
    } catch {
      setSubmitMsg("Network error while submitting.");
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit = mode === "challenge";

  const constraintText = useMemo(() => {
    const s = challenge.scale;
    return `Users ${s.users} · Traffic ${s.traffic} · Writes ${s.writeHeavy} · Durability ${s.durability}`;
  }, [challenge.scale]);

  return (
    <AnswerExplainProvider>
      <div className="flex h-[100dvh] flex-col bg-background text-foreground">
      <BuilderHeader
        challenge={challenge}
        remaining={remaining}
        result={result}
        hintsLeft={hintsLeft}
        showConstraints={showConstraints}
        onToggleConstraints={() => setShowConstraints((v) => !v)}
        onRevealHint={revealHint}
        cheat={cheat}
        onShowAnswer={handleShowAnswer}
      />

      {limitSeconds != null && remaining != null && (
        <div className="border-b border-border px-4 py-2">
          <TimeAttackBar remaining={remaining} limitSeconds={limitSeconds} />
        </div>
      )}

      {showConstraints && (
        <div className="border-b border-border bg-cyan-500/5 px-4 py-2 text-xs">
          <span className="font-bold">Constraints:</span> {constraintText}
        </div>
      )}

      {revealedHints.length > 0 && (
        <div className="border-b border-border bg-amber-500/5 px-4 py-2 text-xs">
          {revealedHints.map((id) => {
            const req = challenge.hardRequirements.find((r) => r.id === id);
            return (
              <p key={id}>
                <span className="font-bold text-amber-700 dark:text-amber-300">
                  Hint:
                </span>{" "}
                {req?.hint ?? `Focus on “${req?.label}” — check which components and arrows it needs.`}
              </p>
            );
          })}
        </div>
      )}

      {/* Below lg the side panels become drawers so the canvas keeps the full width. */}
      <div className="flex gap-2 border-b border-border bg-card px-3 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawer(drawer === "palette" ? null : "palette")}
          aria-expanded={drawer === "palette"}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-hover"
        >
          + Components
        </button>
        <button
          type="button"
          onClick={() => setDrawer(drawer === "brief" ? null : "brief")}
          aria-expanded={drawer === "brief"}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-hover"
        >
          Brief &amp; validate
          {result ? ` · ${result.hardPassed}/${result.hardTotal}` : ""}
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {drawer && (
          <button
            type="button"
            aria-label="Close panel"
            onClick={() => setDrawer(null)}
            className="absolute inset-0 z-30 bg-black/30 lg:hidden"
          />
        )}
        <div
          className={`${
            drawer === "palette" ? "absolute inset-y-0 left-0 z-40 flex shadow-2xl" : "hidden"
          } lg:static lg:z-auto lg:flex lg:shadow-none`}
        >
          <ComponentPalette
            allowedIds={challenge.allowedComponents}
            suggestedIds={challenge.suggestedComponents}
            disabled={frozen}
            onAdd={(id) => {
              addRef.current?.(id);
              setDrawer(null);
            }}
          />
        </div>
        <DesignCanvas
          canvasKey={canvasKey}
          seed={seed}
          frozen={frozen}
          onGraphChange={onGraphChange}
          onClear={handleClear}
          nodeAnnotate={nodeAnnotate}
          addRef={addRef}
        />
        <aside
          className={`${
            drawer === "brief" ? "absolute inset-y-0 right-0 z-40 flex shadow-2xl" : "hidden"
          } min-h-0 w-80 max-w-[90vw] shrink-0 flex-col overflow-hidden border-l border-border bg-card lg:static lg:z-auto lg:flex lg:shadow-none`}
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ChallengeBrief
              challenge={challenge}
              hardResults={result?.hard ?? null}
              allHardPassed={
                !!result &&
                result.hardTotal > 0 &&
                result.hardPassed === result.hardTotal
              }
            />
          </div>
          <ValidatorPanel
            result={result}
            validating={false}
            onValidate={handleValidate}
            canSubmit={canSubmit}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitted={submitted}
            applicantName={name}
            onApplicantNameChange={setName}
            copyActions={
              mode === "practice"
                ? [
                    { label: "Copy report", text: () => markdownReport(challenge, graph, currentResult()) },
                    { label: "Copy AI review prompt", text: () => aiReviewPrompt(challenge, graph, currentResult()) },
                  ]
                : []
            }
          />
        </aside>
      </div>

      <FeedbackStrip
        graph={graph}
        challenge={challenge}
        result={result}
        onReset={handleClear}
        onSave={handleSave}
        disabled={frozen}
      />
      {savedFlash && (
        <p className="pointer-events-none fixed bottom-20 right-6 rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background">
          Design saved locally
        </p>
      )}
      {submitMsg && (
        <p className="border-t border-border bg-card px-4 py-2 text-xs text-muted">
          {submitMsg}
        </p>
      )}

      {frozen && (
        <FreezeOverlay>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || submitted}
            className="mt-3 w-full rounded-xl bg-cyan-600 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitted ? "✓ Submitted" : submitting ? "Submitting…" : "Submit Design"}
          </button>
          {submitMsg && (
            <p role="status" className="mt-2 text-center text-xs text-muted">
              {submitMsg}
            </p>
          )}
        </FreezeOverlay>
      )}
      </div>
    </AnswerExplainProvider>
  );
}
