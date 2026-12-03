import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const K = 3; // units per CSS px

/** Target size: 24px is the WCAG 2.2 AA floor; 44px is comfortable to tap. */
export default function TouchTarget({ className }: QuizDiagramProps) {
  const sq = (x: number, px: number, cls: string, l1: string, l2: string) => (
    <g>
      <rect x={x} y={20} width={px * K} height={px * K} rx={8} className={cls} strokeWidth={2} />
      <Text x={x + (px * K) / 2} y={20 + (px * K) / 2 + 5} size={14} weight={700}>{px}px</Text>
      <Text x={x + (px * K) / 2} y={20 + px * K + 22} size={12} weight={700}>{l1}</Text>
      <Text x={x + (px * K) / 2} y={20 + px * K + 38} size={11} tone="subtle">{l2}</Text>
    </g>
  );
  return (
    <Diagram height={226} className={className}>
      {sq(60, 24, "fill-card stroke-border-strong", "size-6", "WCAG 2.2 AA minimum")}
      {sq(200, 44, "fill-violet-500/15 stroke-violet-500", "size-11", "comfortable to tap")}
      <Text x={200} y={218} size={11} tone="subtle">scale: 1 step = 0.25rem = 4px, so 44 ÷ 4 = 11</Text>
    </Diagram>
  );
}
