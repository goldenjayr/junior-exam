import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const card = (x: number, y: number, w: number, cls = "fill-card stroke-border-strong") => (
  <rect key={`${x}-${y}`} x={x} y={y} width={w} height={30} rx={6} className={cls} strokeWidth={1.5} />
);

/** Last row of a gallery: grid keeps the track width; wrapping flex stretches the leftovers. */
export default function GalleryWrap({ className }: QuizDiagramProps) {
  const W = 120;
  return (
    <Diagram height={238} className={className}>
      <Text x={10} y={16} size={12} weight={700} anchor="start">grid: repeat(auto-fill, minmax(16rem, 1fr))</Text>
      {[10, 140, 270].map((x) => card(x, 24, W))}
      {[10, 140].map((x) => card(x, 62, W))}
      <rect x={270} y={62} width={W} height={30} rx={6} className="fill-none stroke-border" strokeDasharray="4 3" strokeWidth={1.5} />
      <Text x={330} y={81} size={11} tone="subtle">empty track</Text>
      <Text x={200} y={110} size={12} tone="good">last-row cards keep the same width</Text>

      <Text x={10} y={138} size={12} weight={700} anchor="start">flexbox: flex-wrap with flex: 1 1 16rem</Text>
      {[10, 140, 270].map((x) => card(x, 146, W))}
      {card(10, 184, 185, "fill-violet-500/15 stroke-violet-500")}
      {card(201, 184, 189, "fill-violet-500/15 stroke-violet-500")}
      <Text x={200} y={226} size={12} tone="bad">each line fills itself, so the last two stretch</Text>
    </Diagram>
  );
}
