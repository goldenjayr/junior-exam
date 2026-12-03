import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

const rungs = ["aria-labelledby", "aria-label", "<label> or visible text", "placeholder"];

/** Where an accessible name comes from, strongest source first. */
export default function AccessibleName({ className }: QuizDiagramProps) {
  return (
    <Diagram height={212} className={className}>
      <Text x={10} y={16} size={12} weight={700} anchor="start">wins the name</Text>
      {rungs.map((r, i) => (
        <g key={r}>
          <rect x={10} y={26 + i * 42} width={196} height={34} rx={7} className={i === 0 ? "fill-violet-500/15 stroke-violet-500" : "fill-card stroke-border-strong"} strokeWidth={i === 0 ? 2 : 1.5} />
          <Text x={24} y={48 + i * 42} size={12} weight={700} tone="subtle" anchor="start">{i + 1}</Text>
          <Text x={44} y={48 + i * 42} size={12} weight={600} anchor="start">{r}</Text>
        </g>
      ))}
      <Text x={10} y={206} size={12} weight={700} tone="subtle" anchor="start">last resort</Text>
      <Arrow from={[222, 40]} to={[222, 178]} tone="muted" />

      <rect x={252} y={30} width={44} height={44} rx={22} className="fill-card stroke-border-strong" strokeWidth={1.75} />
      <Text x={274} y={59} size={18} weight={700}>✕</Text>
      <Text x={324} y={46} size={11} tone="subtle" anchor="start">aria-label=</Text>
      <Text x={324} y={62} size={11} tone="subtle" anchor="start">&quot;Close dialog&quot;</Text>
      <Arrow from={[274, 78]} to={[274, 112]} />
      <rect x={236} y={116} width={150} height={40} rx={10} className="fill-violet-500/15 stroke-violet-500" strokeWidth={1.75} />
      <Text x={311} y={140} size={13} weight={700}>“Close dialog”</Text>
      <Text x={311} y={176} size={11} tone="subtle">announced instead of ✕</Text>
    </Diagram>
  );
}
