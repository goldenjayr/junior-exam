import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Box, Diagram, Text } from "./kit";

/** The same 800 ms round trip, felt two ways. */
export default function OptimisticUi({ className }: QuizDiagramProps) {
  const X0 = 20;
  const W = 300; // 800 ms
  return (
    <Diagram height={224} className={className}>
      <Text x={12} y={18} size={12} weight={700} anchor="start">Wait for the server</Text>
      <circle cx={X0 + 4} cy={42} r={6} className="fill-foreground" />
      <rect x={X0 + 14} y={34} width={W} height={16} rx={8} className="fill-card-muted stroke-border-strong" strokeWidth={1.5} strokeDasharray="5 4" />
      <Text x={X0 + 14 + W / 2} y={46} size={12} tone="subtle">spinner · 800 ms</Text>
      <Box x={X0 + W + 18} y={30} w={58} h={24} tone="good" label="♥ Liked" size={12} />

      <Text x={12} y={96} size={12} weight={700} anchor="start">Optimistic update</Text>
      <circle cx={X0 + 4} cy={120} r={6} className="fill-foreground" />
      <Box x={X0 + 14} y={108} w={58} h={24} tone="good" label="♥ Liked" size={12} />
      <rect x={X0 + 76} y={112} width={W - 62} height={16} rx={8} className="fill-card-muted stroke-border" strokeWidth={1.5} />
      <Text x={X0 + 76 + (W - 62) / 2} y={124} size={12} tone="subtle">server confirms quietly</Text>

      <Box x={X0 + 14} y={144} w={W + 62} h={26} tone="bad" dashed label="if it fails: revert, and say so" size={12} />

      <line x1={X0 + 4} y1={196} x2={X0 + W + 14} y2={196} className="stroke-subtle" strokeWidth={1} />
      <Text x={X0 + 4} y={214} size={11} tone="subtle" anchor="start">click</Text>
      <Text x={X0 + W + 14} y={214} size={11} tone="subtle" anchor="end">+800 ms</Text>
    </Diagram>
  );
}
