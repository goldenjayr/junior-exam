import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Row({ y, fixed }: { y: number; fixed: boolean }) {
  return (
    <g>
      <rect x={10} y={y} width={280} height={44} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <circle cx={30} cy={y + 22} r={11} className="fill-border-strong" />
      {fixed ? (
        <>
          <rect x={50} y={y + 16} width={150} height={12} rx={6} className="fill-violet-500/40" />
          <Text x={206} y={y + 27} size={14} weight={700} anchor="start">…</Text>
          <rect x={226} y={y + 12} width={58} height={20} rx={5} className="fill-emerald-500/20 stroke-emerald-600" strokeWidth={1.5} />
          <Text x={255} y={y + 27} size={11} weight={600}>2m ago</Text>
        </>
      ) : (
        <>
          <rect x={50} y={y + 16} width={280} height={12} rx={6} className="fill-violet-500/40" />
          <rect x={336} y={y + 12} width={52} height={20} rx={5} className="fill-red-500/10 stroke-red-500" strokeDasharray="4 3" strokeWidth={1.5} />
          <Text x={362} y={y + 27} size={11} weight={600} tone="bad">2m ago</Text>
        </>
      )}
    </g>
  );
}

/** A long name pushes the timestamp out; min-w-0 + truncate + shrink-0 keep both tidy. */
export default function FlexOverflow({ className }: QuizDiagramProps) {
  return (
    <Diagram height={176} className={className}>
      <Row y={26} fixed={false} />
      <Text x={10} y={18} size={12} weight={700} tone="bad" anchor="start">flex items won&apos;t shrink below their content</Text>
      <Text x={10} y={102} size={12} weight={700} tone="good" anchor="start">fix: name min-w-0 truncate, time shrink-0</Text>
      <Row y={110} fixed />
      <Text x={300} y={140} size={11} tone="subtle" anchor="start">name shrinks</Text>
      <Text x={300} y={156} size={11} tone="subtle" anchor="start">time stays whole</Text>
    </Diagram>
  );
}
