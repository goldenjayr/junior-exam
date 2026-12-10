import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tracks, getTrack, getLesson, lessonKey, practiceHref } from "@/lib/learn";
import { CopyBrief } from "@/components/learn/CopyBrief";
import { LearnedToggle } from "@/components/learn/progress";
import { ExplainerView } from "@/components/learn/ExplainerView";
import { LessonQuiz } from "@/components/learn/LessonQuiz";
import { lessonPractice } from "@/lib/learn/practice";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import { lessonDiagram } from "@/lib/learn/diagrams";
import { TagChips } from "@/components/tags/TagChips";
import { lessonTags } from "@/lib/tags";

type Params = Promise<{ track: string; lesson: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return tracks.flatMap((t) => t.lessons.map((l) => ({ track: t.slug, lesson: l.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { track, lesson } = await params;
  const l = getLesson(track, lesson);
  return l ? { title: `${l.title} — Learn`, description: l.summary } : {};
}

function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className={`text-sm font-bold ${tone}`}>{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((x) => (
          <li key={x} className="flex gap-2">
            <span aria-hidden className="text-muted">
              –
            </span>
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function LessonPage({ params }: { params: Params }) {
  const { track, lesson } = await params;
  const t = getTrack(track);
  const l = getLesson(track, lesson);
  if (!t || !l) notFound();

  const idx = t.lessons.indexOf(l);
  const prev = t.lessons[idx - 1];
  const next = t.lessons[idx + 1];
  const diagram = lessonDiagram(t.slug, l.slug);
  const related = (l.related ?? []).map((s) => getLesson(t.slug, s)).filter((x) => x !== undefined);
  const practice = lessonPractice(l);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <article className="mx-auto max-w-3xl px-6 py-14">
        <nav className="flex flex-wrap gap-x-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/learn" className="hover:text-foreground">
            Learn
          </Link>
          <span aria-hidden>/</span>
          <Link href={`/learn/${t.slug}`} className="hover:text-foreground">
            {t.title}
          </Link>
          <span aria-hidden>/</span>
          <span>
            {idx + 1} of {t.lessons.length}
          </span>
        </nav>

        <h1 className="mt-6 text-3xl font-bold text-balance sm:text-4xl">{l.title}</h1>
        <p className="mt-3 max-w-prose text-lg text-pretty text-muted">{l.summary}</p>
        <TagChips tags={lessonTags(t.slug, l.slug)} className="mt-4" />

        <section className="mt-8 space-y-4">
          <p className="max-w-[60ch] text-[17px] leading-relaxed text-pretty">{l.idea}</p>
          <blockquote className="max-w-prose border-l-2 border-border-strong pl-4 text-muted italic">
            {l.mentalModel}
          </blockquote>
        </section>

        {l.explainer && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Start here: the beginner walkthrough</h2>
            <ExplainerView
              explainer={l.explainer}
              checkpoint={
                practice.check
                  ? {
                      afterStep: practice.checkAfterStep,
                      node: (
                        <section aria-labelledby="quick-check" className="border-l-2 border-blue-500 pl-4 sm:pl-5">
                          <h3 id="quick-check" className="text-lg font-bold">Quick check</h3>
                          <p className="mb-4 mt-1 text-sm text-pretty text-muted">
                            Try this before reading on. Getting it wrong now is fine: it makes the next steps stick.
                          </p>
                          <LessonQuiz questions={[practice.check]} continueHref={`#step-${practice.checkAfterStep + 1}`} />
                        </section>
                      ),
                    }
                  : undefined
              }
            />
          </section>
        )}

        {diagram && !l.explainer && (
          <div className="mt-8">
            <QuizIllustration illustration={diagram} bleed="page" />
          </div>
        )}

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          <List title="Use when" items={l.useWhen} tone="text-emerald-700 dark:text-emerald-400" />
          <List title="Avoid when" items={l.avoidWhen} tone="text-red-700 dark:text-red-400" />
          <div className="sm:col-span-2">
            <List title="Trade-offs" items={l.tradeoffs} tone="text-muted" />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-bold">Brief your agent</h2>
          <p className="mt-1 text-sm text-pretty text-muted">
            A ready-to-adapt prompt for Claude Code, Codex, Cursor, or any coding agent. Swap in your
            own names and numbers.
          </p>
          <div className="mt-4">
            <CopyBrief text={l.agentBrief} />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold">Review the output</h2>
          <p className="mt-1 text-sm text-pretty text-muted">You&apos;re the architect. Check these before you accept the work.</p>
          <ul className="mt-4 space-y-2">
            {l.reviewChecklist.map((c) => (
              <li key={c} className="flex gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
                <span aria-hidden className="text-muted">
                  ☐
                </span>
                {c}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="check-yourself" className="mt-12">
          <h2 id="check-yourself" className="text-xl font-bold">Check yourself</h2>
          <p className="mt-1 text-sm text-pretty text-muted">
            {practice.quiz.length
              ? `${practice.quiz.length} question${practice.quiz.length > 1 ? "s" : ""} on this lesson. Answer from memory, then check.`
              : "Explain this concept to a teammate in two sentences."}
          </p>
          {practice.quiz.length > 0 && (
            <div className="mt-4">
              <LessonQuiz questions={practice.quiz} fullQuizHref={l.quizIds?.length ? practiceHref(l.quizIds) : undefined} />
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LearnedToggle id={lessonKey(t.slug, l.slug)} />
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Related</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/learn/${t.slug}/${r.slug}`}
                    className="inline-block rounded-full border border-border bg-card px-3 py-1 text-sm hover:bg-hover"
                  >
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2" aria-label="Lesson navigation">
          {prev ? (
            <Link href={`/learn/${t.slug}/${prev.slug}`} className="rounded-xl p-3 hover:bg-hover">
              <span className="block text-xs text-muted">← Previous</span>
              <span className="font-semibold">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/learn/${t.slug}/${next.slug}`} className="rounded-xl p-3 text-right hover:bg-hover">
              <span className="block text-xs text-muted">Next →</span>
              <span className="font-semibold">{next.title}</span>
            </Link>
          ) : (
            <Link href={`/learn/${t.slug}`} className="rounded-xl p-3 text-right hover:bg-hover">
              <span className="block text-xs text-muted">Track complete</span>
              <span className="font-semibold">Back to {t.title} →</span>
            </Link>
          )}
        </nav>

        <p className="mt-10 text-xs text-muted">
          This page is statically generated at build time (SSG via generateStaticParams) — the same
          technique it teaches.
        </p>
      </article>
    </main>
  );
}
