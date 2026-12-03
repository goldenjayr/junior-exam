import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

/** Server HTML is visible at once but inert until JavaScript loads and React hydrates it. */
export default function HydrationTimeline({ className }: QuizDiagramProps) {
  return (
    <Diagram height={188} className={className}>
      <rect x={10} y={34} width={214} height={34} rx={8} className="fill-red-500/10 stroke-red-500" strokeDasharray="4 3" strokeWidth={1.5} />
      <Text x={117} y={55} size={12} weight={700} tone="bad">visible, but clicks do nothing</Text>
      <rect x={228} y={34} width={162} height={34} rx={8} className="fill-emerald-500/10 stroke-emerald-600" strokeWidth={1.5} />
      <Text x={309} y={55} size={12} weight={700} tone="good">interactive</Text>
      <Arrow from={[10, 90]} to={[388, 90]} tone="muted" />
      <line x1={10} y1={82} x2={10} y2={98} className="stroke-foreground" strokeWidth={1.5} />
      <line x1={226} y1={82} x2={226} y2={98} className="stroke-foreground" strokeWidth={1.5} />
      <Text x={10} y={116} size={11} weight={700} anchor="start">HTML arrives</Text>
      <Text x={10} y={132} size={11} tone="subtle" anchor="start">page paints</Text>
      <Text x={226} y={116} size={11} weight={700} anchor="middle">JS loaded, React hydrates</Text>
      <Text x={226} y={132} size={11} tone="subtle">handlers get attached</Text>
      <rect x={96} y={142} width={60} height={26} rx={7} className="fill-card stroke-border-strong" strokeWidth={1.5} strokeDasharray="4 3" />
      <Text x={126} y={159} size={12} weight={700} tone="subtle">Buy</Text>
      <rect x={278} y={142} width={60} height={26} rx={7} className="fill-violet-600" />
      <Text x={308} y={159} size={12} weight={700} tone="white">Buy</Text>
      <Text x={126} y={182} size={11} tone="bad">dead window (~2s on a slow phone)</Text>
    </Diagram>
  );
}
