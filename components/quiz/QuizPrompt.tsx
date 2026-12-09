"use client";
import GlossaryText from "@/components/glossary/GlossaryText";
import { bulletItems, parseQuizPrompt, splitLead } from "@/lib/quiz/prompt";

export default function QuizPrompt({ prompt }: { prompt: string }) {
  const parts = parseQuizPrompt(prompt);
  // The first non-empty text part renders as the heading.
  const headingIndex = parts.findIndex(
    (p) => p.type !== "code" && p.text.trim() !== ""
  );

  return (
    <div className="space-y-4">
      {parts.map((part, i) => {
        if (part.type === "code") {
          return (
            <pre
              key={i}
              className="overflow-x-auto whitespace-pre rounded-xl bg-slate-900 p-4 font-mono text-sm leading-relaxed text-slate-100"
            >
              {part.code}
            </pre>
          );
        }
        const text = part.text.trim();
        if (!text) return null;
        if (i === headingIndex) {
          const { context, question } = splitLead(text);
          return (
            <div key={i} className="space-y-3">
              {context.map((para, j) => {
                const items = bulletItems(para);
                return items ? (
                  <ul key={j} className="list-disc space-y-1 pl-5 text-base leading-relaxed text-foreground">
                    {items.map((item, k) => (
                      <li key={k}><GlossaryText text={item} /></li>
                    ))}
                  </ul>
                ) : (
                  <p key={j} className="whitespace-pre-wrap text-base leading-relaxed text-foreground">
                    <GlossaryText text={para} />
                  </p>
                );
              })}
              <h2 className="text-xl font-bold leading-snug whitespace-pre-wrap text-foreground sm:text-2xl">
                <GlossaryText text={question} />
              </h2>
            </div>
          );
        }
        return (
          <p
            key={i}
            className="whitespace-pre-wrap text-base leading-relaxed text-subtle"
          >
            <GlossaryText text={text} />
          </p>
        );
      })}
    </div>
  );
}
