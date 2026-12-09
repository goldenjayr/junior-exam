import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

const marks: [string, number, number][] = [
  ["sm", 640, -1],
  ["md", 768, 1],
  ["lg", 1024, -1],
  ["xl", 1280, 1],
  ["2xl", 1536, -1],
];
const X = (px: number) => 14 + (px / 1600) * 372;

/** Tailwind's default breakpoints are min-widths: a variant applies from there and wider. */
export default function Breakpoints({ className }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      <Text x={10} y={18} size={12} weight={700} anchor="start">every breakpoint is a min-width</Text>
      <rect x={14} y={74} width={372} height={6} rx={3} className="fill-border" />
      <rect x={X(768)} y={74} width={386 - X(768)} height={6} rx={3} className="fill-violet-500/60" />
      <line x1={14} y1={68} x2={14} y2={86} className="stroke-subtle" strokeWidth={1.5} />
      <Text x={14} y={62} size={11} tone="subtle" anchor="start">0px</Text>
      {marks.map(([n, px, side]) => (
        <g key={n}>
          <line x1={X(px)} y1={68} x2={X(px)} y2={86} className="stroke-foreground" strokeWidth={1.5} />
          <Text x={X(px)} y={side < 0 ? 62 : 102} size={12} weight={700}>{n}</Text>
          <Text x={X(px)} y={side < 0 ? 46 : 118} size={11} tone="subtle">{px}px</Text>
        </g>
      ))}
      <Text x={14} y={146} size={12} weight={600} tone="subtle" anchor="start">no prefix: every width, from 0px up</Text>
      <Arrow from={[14, 156]} to={[384, 156]} tone="muted" />
      <Text x={X(768)} y={186} size={12} weight={700} tone="focus" anchor="start">md: from 768px and wider</Text>
      <Arrow from={[X(768), 196]} to={[384, 196]} tone="focus" />
    </Diagram>
  );
}
