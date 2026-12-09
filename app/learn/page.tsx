import type { Metadata } from "next";
import Link from "next/link";
import { tracks, lessonKey } from "@/lib/learn";
import { LessonSearch } from "@/components/learn/LessonSearch";
import { ProgressMeter } from "@/components/learn/progress";
import { lessonTags } from "@/lib/tags";

export const metadata: Metadata = {
  title: "Learn — Architect-level skills for agentic development",
  description:
    "Rendering strategies, system design, UI/UX craft, AI engineering, and agentic workflow — each concept with an agent brief, review checklist, and practice quiz.",
};

export default function LearnHubPage() {
  const allKeys = tracks.flatMap((t) => t.lessons.map((l) => lessonKey(t.slug, l.slug)));
  const searchItems = tracks.flatMap((t) =>
    t.lessons.map((l) => ({
      href: `/learn/${t.slug}/${l.slug}`,
      key: lessonKey(t.slug, l.slug),
      title: l.title,
      summary: l.summary,
      track: t.title,
      tags: lessonTags(t.slug, l.slug),
    }))
  );

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-14">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Think like the architect.
          <br />
          <span className="text-muted">Let the agent type.</span>
        </h1>
        <p className="mt-3 max-w-[52ch] text-pretty text-muted">
          When agents write the code, your job is the decisions: rendering strategy, system shape,
          UI quality, AI design, and how you brief and review the work. Every concept here ends with
          a copyable agent brief, a review checklist, and a quick quiz.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <Link href="/" className="rounded-xl px-3 py-2 text-muted hover:text-foreground">
            ← Home
          </Link>
          <Link
            href="/quiz?q=382,385,388,392,335,340,394,398,401,404,406,408,413,418,419&mode=practice"
            className="rounded-xl border border-border px-3 py-2 font-semibold hover:bg-hover"
          >
            Take the Architect Blitz →
          </Link>
          <Link href="/glossary" className="rounded-xl border border-border px-3 py-2 font-semibold hover:bg-hover">
            Glossary →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-[1fr_220px] sm:items-end">
          <LessonSearch items={searchItems} />
          <ProgressMeter ids={allKeys} label="concepts learned" />
        </div>

        <ol className="mt-10 grid gap-4">
          {tracks.map((t, i) => (
            <li key={t.slug}>
              <Link
                href={`/learn/${t.slug}`}
                className="group grid gap-4 rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg hover:shadow-[var(--accent-glow)] sm:grid-cols-[1fr_200px] sm:items-center"
              >
                <div>
                  <p className={`text-xs font-bold uppercase tracking-widest ${t.accent}`}>
                    Track {i + 1} · {t.lessons.length} concepts
                  </p>
                  <h2 className="mt-1 text-xl font-bold">{t.title}</h2>
                  <p className="mt-1 text-sm text-muted">{t.tagline}</p>
                </div>
                <ProgressMeter ids={t.lessons.map((l) => lessonKey(t.slug, l.slug))} />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
