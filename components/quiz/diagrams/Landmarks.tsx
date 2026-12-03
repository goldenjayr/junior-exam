import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Region({ x, y, w, h, tag, role, landmark = true }: { x: number; y: number; w: number; h: number; tag: string; role: string; landmark?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} className={landmark ? "fill-violet-500/10 stroke-violet-500" : "fill-card-muted stroke-border-strong"} strokeWidth={landmark ? 1.75 : 1.25} strokeDasharray={landmark ? undefined : "4 3"} />
      <Text x={x + w / 2} y={y + h / 2 - 2} size={12} weight={700}>{tag}</Text>
      <Text x={x + w / 2} y={y + h / 2 + 13} size={11} tone={landmark ? "focus" : "subtle"}>{role}</Text>
    </g>
  );
}

/** Directly inside <body>: which elements screen readers can jump between. */
export default function Landmarks({ className }: QuizDiagramProps) {
  return (
    <Diagram height={238} className={className}>
      <Region x={10} y={8} w={380} h={34} tag="<header>" role="banner" />
      <Region x={10} y={48} w={92} h={128} tag="<nav>" role="navigation" />
      <rect x={108} y={48} width={176} height={128} rx={6} className="fill-violet-500/10 stroke-violet-500" strokeWidth={1.75} />
      <Text x={196} y={66} size={12} weight={700}>&lt;main&gt;</Text>
      <Text x={196} y={80} size={11} tone="focus">main</Text>
      <Region x={118} y={90} w={156} h={36} tag="<article>" role="not a landmark" landmark={false} />
      <Region x={118} y={132} w={156} h={36} tag="<section>" role="region only if named" landmark={false} />
      <Region x={290} y={48} w={100} h={128} tag="<aside>" role="complementary" />
      <Region x={10} y={182} w={380} h={34} tag="<footer>" role="contentinfo" />
      <Text x={200} y={232} size={11} tone="subtle">a plain &lt;div&gt; has no role at all</Text>
    </Diagram>
  );
}
