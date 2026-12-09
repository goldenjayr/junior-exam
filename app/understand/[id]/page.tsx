import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { quizQuestions } from "@/lib/quiz";
import { formatCorrectAnswer } from "@/lib/quiz/reveal";
import { explainPrompt, learningForQuestion } from "@/lib/learn/for-question";
import { practiceHref } from "@/lib/learn";
import { ExplainerView } from "@/components/learn/ExplainerView";
import { CopyBrief } from "@/components/learn/CopyBrief";
import GlossaryText from "@/components/glossary/GlossaryText";
import QuizIllustration from "@/components/quiz/QuizIllustration";

type Params = Promise<{ id: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return quizQuestions.map((q) => ({ id: String(q.id) }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const l = learningForQuestion(Number(id));
  return l ? { title: `Understand: ${l.primer.title}` } : {};
}

export default async function UnderstandPage({ params }: { params: Params }) {
  const { id } = await params;
  const learning = learningForQuestion(Number(id));
  if (!learning) notFound();
  const { question: q, lessons, primer } = learning;
  const answer = formatCorrectAnswer(q);
  const lead = lessons.find((x) => x.lesson.explainer);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <article className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-sm text-muted">
          Understand this · {primer.title}
          <span className="ml-2 text-subtle">(opened in a new tab; close it to carry on with your quiz)</span>
        </p>

        <section className="mt-5 rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-muted">The question</p>
          <p className="mt-2 max-w-[62ch] whitespace-pre-line leading-relaxed text-pretty"><GlossaryText text={q.prompt} /></p>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Answer</p>
          <pre className="mt-1 whitespace-pre-wrap font-mono text-sm">{answer}</pre>
          {q.explanation && <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-pretty text-muted"><GlossaryText text={q.explanation} /></p>}
        </section>

        {q.explainIllustration && (
          <div className="mt-6">
            <QuizIllustration illustration={q.explainIllustration} bleed="page" />
          </div>
        )}

        {lead?.lesson.explainer ? (
          <section className="mt-10">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">The full story</p>
            <h1 className="mt-1 text-3xl font-bold text-balance">{lead.lesson.title}</h1>
            <p className="mt-2 max-w-prose text-pretty text-muted">{lead.lesson.summary}</p>
            <div className="mt-6">
              <ExplainerView explainer={lead.lesson.explainer} />
            </div>
          </section>
        ) : (
          <section className="mt-10">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">New to this area?</p>
            <h1 className="mt-1 text-3xl font-bold text-balance">{primer.title}, from the start</h1>
            <div className="mt-5 rounded-2xl border border-sky-300/60 bg-sky-500/10 p-5 dark:border-sky-700/60">
              <p className="max-w-[60ch] text-lg leading-relaxed text-pretty">{primer.eli5}</p>
              <p className="mt-3 max-w-[60ch] italic text-muted">{primer.analogy}</p>
            </div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {primer.ideas.map((i) => (
                <li key={i.heading} className="rounded-xl border border-border bg-card p-4">
                  <h2 className="font-bold">{i.heading}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-pretty text-muted">{i.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-border bg-card-muted px-4 py-3 text-sm">
              <span className="font-bold">Try this: </span>
              {primer.practice}
            </p>
          </section>
        )}

        {lessons.length > 0 && (
          <section className="mt-10">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted">Keep learning</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {lessons.map(({ track, lesson }) => (
                <li key={`${track.slug}/${lesson.slug}`}>
                  <Link
                    href={`/learn/${track.slug}/${lesson.slug}`}
                    className="inline-block rounded-full border border-border bg-card px-3 py-1.5 text-sm hover:bg-hover"
                  >
                    {lesson.title} →
                  </Link>
                </li>
              ))}
            </ul>
            {lead?.lesson.quizIds && (
              <Link
                href={practiceHref(lead.lesson.quizIds)}
                className="mt-4 inline-block rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
              >
                Practise this lesson →
              </Link>
            )}
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-xl font-bold">Want it explained another way?</h2>
          <p className="mt-1 text-sm text-pretty text-muted">
            Paste this into any AI assistant for a custom beginner explanation of exactly this question.
          </p>
          <div className="mt-4">
            <CopyBrief text={explainPrompt(q, answer)} />
          </div>
        </section>
      </article>
    </main>
  );
}
