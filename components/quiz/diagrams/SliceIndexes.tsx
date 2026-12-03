import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const L = ["a", "b", "c", "d", "e"];
const X0 = 60;
const W = 56;

/** Python slices include the start index and stop before the end index. */
export default function SliceIndexes({ className }: QuizDiagramProps) {
  return (
    <Diagram height={196} className={className}>
      <Text x={10} y={44} size={11} tone="subtle" anchor="start">index</Text>
      {L.map((c, i) => (
        <g key={c}>
          <Text x={X0 + i * W + W / 2} y={44} size={12} weight={700}>{i}</Text>
          <rect x={X0 + i * W} y={52} width={W} height={36} className={i >= 1 && i <= 3 ? "fill-violet-500/25 stroke-violet-500" : "fill-card stroke-border-strong"} strokeWidth={1.5} />
          <Text x={X0 + i * W + W / 2} y={76} size={15} weight={700}>{c}</Text>
          <Text x={X0 + i * W + W / 2} y={106} size={12} tone="subtle">{i - 5}</Text>
        </g>
      ))}
      <line x1={X0 + 4 * W} y1={46} x2={X0 + 4 * W} y2={94} className="stroke-red-500" strokeWidth={2} strokeDasharray="4 3" />
      <Text x={10} y={106} size={11} tone="subtle" anchor="start">negative</Text>
      <path d={`M${X0 + W},124 v6 H${X0 + 4 * W} v-6`} className="fill-none stroke-violet-500" strokeWidth={1.75} />
      <Text x={X0 + 2.5 * W} y={148} size={12} weight={700} tone="focus">items[1:4]: starts at 1, stops before 4</Text>
      <path d={`M${X0 + 3 * W},158 v6 H${X0 + 5 * W} v-6`} className="fill-none stroke-emerald-600" strokeWidth={1.75} />
      <Text x={X0 + 4 * W} y={182} size={12} weight={700} tone="good">items[-2:]: the last two</Text>
    </Diagram>
  );
}
