import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Box, Diagram, Text } from "./kit";

const calls = ["getUser", "getOrders", "getRecs"];
const X0 = 40;
const MS = 300 / 113; // ms per px: 300 ms = 113 px

/** Sequential awaits add up; independent calls with Promise.all overlap. */
export default function WaterfallParallel({ className }: QuizDiagramProps) {
  const bar = (i: number, x: number, y: number, tone: "base" | "focus") => (
    <Box key={`${x}-${y}`} x={x} y={y} w={113} h={20} tone={tone} label={calls[i]} size={11} />
  );
  return (
    <Diagram height={222} className={className}>
      <Text x={12} y={16} size={12} weight={700} anchor="start">await one after another: 900 ms total</Text>
      {calls.map((_, i) => bar(i, X0 + i * 113, 24 + i * 24, "base"))}

      <Text x={12} y={112} size={12} weight={700} anchor="start">await Promise.all([…])</Text>
      {calls.map((_, i) => bar(i, X0, 120 + i * 24, "focus"))}
      <Text x={X0 + 122} y={170} size={12} weight={700} tone="good" anchor="start">300 ms = the slowest call</Text>

      <line x1={X0} y1={198} x2={X0 + 339} y2={198} className="stroke-subtle" strokeWidth={1} />
      {[0, 300, 600, 900].map((ms) => (
        <g key={ms}>
          <line x1={X0 + ms / MS} y1={194} x2={X0 + ms / MS} y2={202} className="stroke-subtle" strokeWidth={1} />
          <Text x={X0 + ms / MS} y={216} size={11} tone="subtle">{`${ms}`}</Text>
        </g>
      ))}
      <Text x={12} y={216} size={11} tone="subtle" anchor="start">ms</Text>
    </Diagram>
  );
}
