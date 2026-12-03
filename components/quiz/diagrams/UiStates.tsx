import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Frame({ x, title, built, children }: { x: number; title: string; built?: boolean; children: React.ReactNode }) {
  return (
    <g>
      <rect x={x} y={8} width={86} height={118} rx={8} className={built ? "fill-violet-500/10 stroke-violet-500" : "fill-card stroke-border-strong"} strokeWidth={built ? 2 : 1.5} strokeDasharray={built ? undefined : undefined} />
      {children}
      <Text x={x + 43} y={146} size={12} weight={700}>{title}</Text>
      {built && <Text x={x + 43} y={162} size={11} tone="focus">built so far</Text>}
    </g>
  );
}

const bar = (x: number, y: number, w: number, cls = "fill-border-strong") => (
  <rect x={x} y={y} width={w} height={9} rx={4.5} className={cls} />
);

/** The list screen's states. Agents build the happy path; ask for the rest. */
export default function UiStates({ className }: QuizDiagramProps) {
  return (
    <Diagram height={176} className={className}>
      <Frame x={8} title="Loading">
        {[22, 44, 66, 88].map((y) => (
          <g key={y}>
            <circle cx={26} cy={y + 4} r={6} className="fill-border-strong" />
            {bar(38, y, 44, "fill-border-strong")}
          </g>
        ))}
      </Frame>
      <Frame x={102} title="Empty">
        <rect x={30} y={26} width={30} height={24} rx={5} className="fill-none stroke-border-strong" strokeWidth={1.5} strokeDasharray="4 3" />
        {bar(24, 62, 42)}
        {bar(30, 76, 30, "fill-border")}
        <rect x={123} y={92} width={44} height={16} rx={8} className="fill-violet-600" />
      </Frame>
      <Frame x={196} title="Error">
        <path d="M239 28 L256 58 H222 Z" className="fill-none stroke-red-500" strokeWidth={2} strokeLinejoin="round" />
        {bar(214, 68, 58)}
        <rect x={219} y={92} width={48} height={16} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
        <Text x={243} y={104} size={11} weight={700}>Retry</Text>
      </Frame>
      <Frame x={290} title="Populated" built>
        {[22, 44, 66, 88].map((y) => (
          <g key={y}>
            <circle cx={308} cy={y + 4} r={6} className="fill-violet-500/50" />
            {bar(320, y, 46, "fill-border-strong")}
          </g>
        ))}
      </Frame>
    </Diagram>
  );
}
