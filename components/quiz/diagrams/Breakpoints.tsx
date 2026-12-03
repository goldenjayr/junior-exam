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
    <Diagram height={188} className={className}>
      <rect x={14} y={92} width={372} height={6} rx={3} className="fill-border" />
      <rect x={X(768)} y={92} width={386 - X(768)} height={6} rx={3} className="fill-violet-500/60" />
      {marks.map(([n, px, side]) => (
        <g key={n}>
          <line x1={X(px)} y1={86} x2={X(px)} y2={104} className="stroke-foreground" strokeWidth={1.5} />
          <Text x={X(px)} y={side < 0 ? 80 : 120} size={12} weight={700}>{n}</Text>
          <Text x={X(px)} y={side < 0 ? 64 : 136} size={11} tone="subtle">{px}px</Text>
        </g>
      ))}
      <Text x={14} y={44} size={11} tone="subtle" anchor="start">no prefix = the smallest screens</Text>
      <Arrow from={[X(768), 164]} to={[384, 164]} tone="focus" label="md:  applies from here and wider" labelAt={[300, 156]} />
      <Text x={386} y={20} size={12} weight={700} anchor="end">every breakpoint is a min-width</Text>
    </Diagram>
  );
}
