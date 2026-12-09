import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Every hot reload re-runs the module; a client per reload means a pool per reload. */
export default function PoolPileup({ className }: QuizDiagramProps) {
  return (
    <Diagram height={196} className={className}>
      <Text x={10} y={16} size={12} weight={700} tone="bad" anchor="start">a new client per reload</Text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Box x={10} y={26 + i * 36} w={124} h={30} tone="bad" dashed label={`reload ${i + 1}: pool of 5`} size={11} />
          <Arrow from={[134, 41 + i * 36]} to={[150, 95]} tone="bad" />
        </g>
      ))}
      <Box x={150} y={78} w={44} h={34} tone="bad" label="DB" size={12} />
      <Text x={10} y={186} size={11} tone="bad" anchor="start">pools pile up: “too many clients”</Text>

      <line x1={206} x2={206} y1={8} y2={192} className="stroke-border" strokeWidth={1} />

      <Text x={306} y={16} size={12} weight={700} tone="good">one client on globalThis</Text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Box x={218} y={26 + i * 36} w={70} h={30} tone="muted" label={`reload ${i + 1}`} size={11} />
          <Arrow from={[288, 41 + i * 36]} to={[310, 95]} tone="good" />
        </g>
      ))}
      <Box x={310} y={70} w={82} h={50} tone="good" label="1 client" sub="pool of 5" size={12} subSize={11} />
      <Text x={306} y={186} size={11} tone="good">reused: the pool stays one size</Text>
    </Diagram>
  );
}
