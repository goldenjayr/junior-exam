import type { Metadata } from "next";
import Link from "next/link";
import { glossary } from "@/lib/glossary";
import GlossarySearch from "@/components/glossary/GlossarySearch";

export const metadata: Metadata = { title: "Glossary" };

export default function GlossaryPage() {
  const items = glossary.map((e) => ({ slug: e.slug, term: e.term, short: e.short, rich: !!e.eli5 }));
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link href="/learn" className="text-sm text-muted hover:text-foreground">
          ← Learn
        </Link>
        <h1 className="mt-4 text-4xl font-bold text-balance">Glossary</h1>
        <p className="mt-2 max-w-prose text-pretty text-muted">
          Every word the quiz and lessons use, in plain English. In a quiz, click any dotted-underlined word to jump here.
        </p>
        <div className="mt-8">
          <GlossarySearch items={items} />
        </div>
      </div>
    </main>
  );
}
