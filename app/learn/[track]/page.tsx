import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tracks, getTrack, lessonKey, practiceHref } from "@/lib/learn";
import { LearnedDot, ProgressMeter } from "@/components/learn/progress";
import { TagChips } from "@/components/tags/TagChips";
import { lessonTags } from "@/lib/tags";

export const dynamicParams = false;

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ track: string }> }): Promise<Metadata> {
  const t = getTrack((await params).track);
  return t ? { title: `${t.title} — Learn`, description: t.tagline } : {};
}

export default async function TrackPage({ params }: { params: Promise<{ track: string }> }) {
  const t = getTrack((await params).track);
  if (!t) notFound();

  const allQuizIds = [...new Set(t.lessons.flatMap((l) => l.quizIds ?? []))];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-14">
        <nav className="text-sm text-muted">
          <Link href="/learn" className="hover:text-foreground">
            ← All tracks
          </Link>
        </nav>
        <p className={`mt-6 text-xs font-bold uppercase tracking-widest ${t.accent}`}>Track</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{t.title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t.tagline}</p>

        <aside className="mt-6 max-w-2xl rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-muted">Why it matters now</p>
          <p className="mt-2 text-sm leading-relaxed">{t.why}</p>
        </aside>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_240px] sm:items-center">
          <div className="flex flex-wrap gap-3 text-sm">
            {allQuizIds.length > 0 && (
              <Link
                href={practiceHref(allQuizIds)}
                className="rounded-xl bg-foreground px-4 py-2 font-semibold text-background hover:opacity-90"
              >
                Practice this track ({allQuizIds.length} questions) →
              </Link>
            )}
            {t.practice?.map((p) => (
              <Link key={p.href} href={p.href} className="rounded-xl border border-border px-4 py-2 font-semibold hover:bg-hover">
                {p.label} →
              </Link>
            ))}
          </div>
          <ProgressMeter ids={t.lessons.map((l) => lessonKey(t.slug, l.slug))} />
        </div>

        <ol className="mt-10 grid gap-3 sm:grid-cols-2">
          {t.lessons.map((l, i) => (
            <li key={l.slug}>
              <Link
                href={`/learn/${t.slug}/${l.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-border-strong hover:shadow-lg hover:shadow-[var(--accent-glow)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <LearnedDot id={lessonKey(t.slug, l.slug)} />
                </div>
                <h2 className="mt-1 font-bold">{l.title}</h2>
                <p className="mt-1 text-sm text-muted">{l.summary}</p>
                <TagChips tags={lessonTags(t.slug, l.slug)} className="mt-3" />
              </Link>
            </li>
          ))}
        </ol>

        {t.matrix && (
          <section className="mt-12">
            <h2 className="text-xl font-bold">{t.matrix.caption}</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-card-muted text-xs uppercase tracking-wide text-muted">
                  <tr>
                    {t.matrix.columns.map((c) => (
                      <th key={c} scope="col" className="px-4 py-3 font-semibold">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {t.matrix.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, j) =>
                        j === 0 ? (
                          <th key={j} scope="row" className="px-4 py-3 font-semibold">
                            {cell}
                          </th>
                        ) : (
                          <td key={j} className="px-4 py-3 text-muted">
                            {cell}
                          </td>
                        )
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
