"use client";

import GlossaryText from "@/components/glossary/GlossaryText";
import { createElement } from "react";
import type { QuizIllustration as Illustration } from "@/lib/quiz/types";
import { getQuizDiagram } from "@/lib/quiz/diagrams";
import { useSettings } from "@/lib/use-settings";

export default function QuizIllustration({
  illustration,
  bleed = false,
}: {
  illustration: Illustration;
  /**
   * On phones, run edge to edge so diagram text stays legible: "page" undoes a
   * px-6 parent, "card" undoes a p-5 card. A 400-unit diagram squeezed to 260px
   * makes its 11-unit text about 7px.
   */
  bleed?: false | "page" | "card";
}) {
  const { settings } = useSettings();
  if (!settings.diagrams) return null;
  if (illustration.kind === "image") {
    return (
      <figure className="mb-5 overflow-hidden rounded-xl border border-border bg-background">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={illustration.src}
          alt={illustration.alt}
          className="mx-auto max-h-64 w-full object-contain p-3"
        />
        {illustration.caption ? (
          <figcaption className="border-t border-border px-3 py-2 text-center text-xs text-subtle">
            <GlossaryText text={illustration.caption} />
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const Diagram = getQuizDiagram(illustration.diagram);
  return (
    <figure
      className={`mb-5 overflow-hidden border-border bg-background ${
        bleed === "page" ? "-mx-6 border-y sm:mx-0 sm:rounded-xl sm:border"
          : bleed === "card" ? "-mx-5 border-y sm:mx-0 sm:rounded-xl sm:border"
          : "rounded-xl border"
      }`}
    >
      <div className={bleed ? "px-1.5 py-2 sm:p-4" : "p-3 sm:p-4"}>
        {Diagram ? (
          createElement(Diagram, {
            className: "mx-auto h-auto w-full max-w-xl",
            blankFocus: illustration.blankFocus,
            blankLabels: illustration.blankLabels,
          })
        ) : (
          <p className="px-2 py-6 text-center text-sm text-subtle">
            {illustration.alt}
          </p>
        )}
      </div>
      {illustration.caption ? (
        <figcaption className="border-t border-border px-3 py-2 text-center text-xs text-subtle">
          <GlossaryText text={illustration.caption} />
        </figcaption>
      ) : null}
      <span className="sr-only">{illustration.alt}</span>
    </figure>
  );
}
