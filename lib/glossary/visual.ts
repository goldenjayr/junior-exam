import type { QuizIllustration } from "../quiz/types.ts";
import { tracks } from "../learn/index.ts";
import { lessonDiagram } from "../learn/diagrams.ts";
import { glossaryDiagram } from "./diagrams.ts";
import type { GlossaryEntry } from "./types.ts";

/**
 * The picture for a term: its own diagram if it has one, otherwise the diagram from the first
 * lesson that teaches it, labelled as such so it is never passed off as a perfect fit.
 */
export function glossaryVisual(e: GlossaryEntry): QuizIllustration | undefined {
  const own = glossaryDiagram(e.slug);
  if (own) return own;
  for (const key of e.lessons) {
    const [t, l] = key.split("/");
    const lesson = tracks.find((x) => x.slug === t)?.lessons.find((x) => x.slug === l);
    if (!lesson) continue;
    const ld = lessonDiagram(t, l);
    if (ld && ld.kind === "svg") return { ...ld, caption: `From the lesson “${lesson.title}”: ${ld.caption ?? ""}`.trim() };
    const step = lesson.explainer?.steps.find((s) => s.diagram);
    if (step?.diagram) return { kind: "svg", diagram: step.diagram.key, alt: step.diagram.alt, caption: `From the lesson “${lesson.title}”: ${step.diagram.caption ?? step.heading}` };
  }
  return undefined;
}
