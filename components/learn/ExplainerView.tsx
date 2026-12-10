import type { ReactNode } from "react";
import GlossaryText from "@/components/glossary/GlossaryText";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import type { Explainer } from "@/lib/learn/types";

/** Beginner-first walkthrough: plain-words summary, numbered steps with pictures, jargon, mistakes. */
export function ExplainerView({
  explainer: e,
  checkpoint,
}: {
  explainer: Explainer;
  /** Shown between steps: after step `afterStep` (1-based), before the next one. */
  checkpoint?: { afterStep: number; node: ReactNode };
}) {
  const split = checkpoint && checkpoint.afterStep < e.steps.length ? checkpoint.afterStep : e.steps.length;
  const step = (s: Explainer["steps"][number], i: number) => (
    <li key={s.heading} id={`step-${i + 1}`} className="scroll-mt-6 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background"
        >
          {i + 1}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-balance">{s.heading.replace(/^\d+\.\s*/, "")}</h3>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-pretty"><GlossaryText text={s.body} /></p>
        </div>
      </div>
      {s.diagram && (
        <div className="mt-4">
          <QuizIllustration
            bleed="card"
            illustration={{ kind: "svg", diagram: s.diagram.key, alt: s.diagram.alt, caption: s.diagram.caption }}
          />
        </div>
      )}
    </li>
  );
  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-sky-300/60 bg-sky-500/10 p-5 dark:border-sky-700/60">
        <p className="text-xs font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">In plain words</p>
        <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-pretty"><GlossaryText text={e.eli5} /></p>
      </div>

      <ol className="space-y-6">{e.steps.slice(0, split).map(step)}</ol>

      {checkpoint && split < e.steps.length && (
        <>
          {checkpoint.node}
          <ol start={split + 1} className="space-y-6">
            {e.steps.slice(split).map((s, i) => step(s, i + split))}
          </ol>
        </>
      )}

      <section>
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted">Jargon, decoded</h3>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {e.jargon.map((j) => (
            <div key={j.term} className="rounded-xl border border-border bg-card px-4 py-3">
              <dt className="font-semibold">{j.term}</dt>
              <dd className="mt-1 text-sm text-pretty text-muted">{j.plain}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-red-300/60 bg-red-500/5 p-5 dark:border-red-800/60">
        <h3 className="text-sm font-bold text-red-700 dark:text-red-400">Mistakes beginners (and agents) make</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {e.mistakes.map((m) => (
            <li key={m} className="flex gap-2">
              <span aria-hidden className="text-red-500">
                ✕
              </span>
              <span className="text-pretty">{m}</span>
            </li>
          ))}
        </ul>
      </section>

      {e.deeper && (
        <details className="group rounded-2xl border border-border bg-card p-5">
          <summary className="cursor-pointer text-sm font-bold">
            Going deeper <span className="font-normal text-muted">(ideas from the book)</span>
          </summary>
          <ul className="mt-3 space-y-3 text-sm">
            {e.deeper.map((d) => (
              <li key={d} className="flex gap-2">
                <span aria-hidden className="text-muted">
                  –
                </span>
                <span className="max-w-[62ch] text-pretty">{d}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <section>
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted">Remember these</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {e.takeaways.map((t) => (
            <li key={t} className="rounded-xl border border-emerald-300/60 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-pretty dark:border-emerald-700/60">
              <span aria-hidden className="mr-1 text-emerald-600 dark:text-emerald-400">
                ✓
              </span>
              {t}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
