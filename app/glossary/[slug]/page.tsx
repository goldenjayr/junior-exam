import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { glossary, getEntry } from "@/lib/glossary";
import { getLesson, getTrack } from "@/lib/learn";
import { glossaryVisual } from "@/lib/glossary/visual";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import { CopyBrief } from "@/components/learn/CopyBrief";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;
export const generateStaticParams = () => glossary.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const e = getEntry((await params).slug);
  return e ? { title: `${e.term}: explained simply` } : {};
}

export default async function GlossaryTermPage({ params }: { params: Params }) {
  const e = getEntry((await params).slug);
  if (!e) notFound();
  const lessons = e.lessons.flatMap((k) => {
    const [t, l] = k.split("/");
    const lesson = getLesson(t, l);
    return lesson ? [{ href: `/learn/${t}/${l}`, title: lesson.title, track: getTrack(t)?.title ?? t }] : [];
  });
  const related = (e.related ?? []).flatMap((s) => {
    const r = getEntry(s);
    return r ? [r] : [];
  });
  const diagram = glossaryVisual(e);
  const prompt = `Explain "${e.term}" to a complete beginner, with a real-world analogy and one small example. Then ask me two questions to check I understood.`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <article className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-sm text-muted">
          <Link href="/glossary" className="hover:text-foreground">
            ← Glossary
          </Link>
          <span className="ml-2 text-subtle">(opened from your quiz? close this tab to carry on)</span>
        </p>
        <h1 className="mt-4 text-4xl font-bold text-balance">{e.term}</h1>
        {e.aliases.length > 0 && <p className="mt-1 text-sm text-muted">Also written: {e.aliases.join(", ")}</p>}
        <p className="mt-4 max-w-[62ch] text-xl leading-relaxed text-pretty">{e.short}</p>

        {e.eli5 && (
          <section className="mt-8 rounded-2xl border border-sky-300/60 bg-sky-500/10 p-5 dark:border-sky-700/60">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">In plain words</p>
            <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-pretty">{e.eli5}</p>
          </section>
        )}

        {diagram && (
          <div className="mt-6">
            <QuizIllustration illustration={diagram} bleed="page" />
          </div>
        )}

        {e.analogy && (
          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">Think of it like</p>
            <p className="mt-2 max-w-[60ch] leading-relaxed text-pretty">{e.analogy}</p>
          </section>
        )}

        {e.example && (
          <section className="mt-6 rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">A small example</p>
            <p className="mt-2 max-w-[60ch] leading-relaxed text-pretty">{e.example}</p>
          </section>
        )}

        {e.mistakes && e.mistakes.length > 0 && (
          <section className="mt-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Easy mistakes</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {e.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>
        )}

        {lessons.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Learn it properly</h2>
            <ul className="mt-2 grid gap-2">
              {lessons.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block rounded-xl border border-border bg-card p-3 hover:bg-hover">
                    <span className="font-semibold">{l.title}</span>
                    <span className="ml-2 text-sm text-muted">{l.track}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Related words</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {related.map((r) => (
                <Link key={r.slug} href={`/glossary/${r.slug}`} className="rounded-full border border-border px-3 py-1 text-sm font-semibold hover:bg-hover">
                  {r.term}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Still fuzzy? Ask an AI</h2>
          <p className="mb-2 mt-1 text-sm text-muted">Paste this into any assistant for a deeper walkthrough.</p>
          <CopyBrief text={prompt} />
        </section>
      </article>
    </main>
  );
}
