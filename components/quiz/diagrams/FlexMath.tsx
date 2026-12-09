import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const K = 380 / 424; // units per px

/** flex-1 means flex: 1 (basis 0%): the space left after fixed items splits equally. */
export default function FlexMath({ className }: QuizDiagramProps) {
  const seg = (x: number, w: number, cls: string, a: string, b: string) => (
    <g>
      <rect x={x} y={58} width={w * K} height={44} rx={6} className={cls} strokeWidth={1.5} />
      <Text x={x + (w * K) / 2} y={78} size={13} weight={700}>{a}</Text>
      <Text x={x + (w * K) / 2} y={94} size={11} tone="subtle">{b}</Text>
    </g>
  );
  return (
    <Diagram height={178} className={className}>
      <path d={`M10,48 v-6 H390 v6`} className="fill-none stroke-subtle" strokeWidth={1.5} />
      <Text x={200} y={36} size={12} weight={700}>w-[424px] container</Text>
      {seg(10, 164, "fill-violet-500/15 stroke-violet-500", "164", "flex-1")}
      {seg(10 + 164 * K, 164, "fill-violet-500/15 stroke-violet-500", "164", "flex-1")}
      {seg(10 + 328 * K, 96, "fill-card stroke-border-strong", "96", "w-24")}
      <Text x={200} y={130} size={12} weight={700}>424 − 96 = 328, then 328 ÷ 2 = 164 each</Text>
      <Text x={200} y={152} size={12} tone="subtle">the label text does not change the split</Text>
      <Text x={200} y={170} size={12} tone="subtle">flex-grow alone (basis auto) gives longer text more room</Text>
    </Diagram>
  );
}
