import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Every hot reload re-runs the module; a client per reload means a pool per reload. */
export default function PoolPileup({ className }: QuizDiagramProps) {
  return (
    <Diagram height={222} className={className}>
      <Text x={10} y={16} size={12} weight={700} tone="bad" anchor="start">a new client per reload</Text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Box x={10} y={26 + i * 36} w={122} h={30} tone="bad" dashed label={`reload ${i + 1}: pool of 5`} size={11} />
          <Arrow from={[132, 41 + i * 36]} to={[150, 100]} tone="bad" />
        </g>
      ))}
      <Box x={150} y={84} w={44} h={32} tone="bad" label="DB" size={12} />
      <Text x={10} y={188} size={11} tone="bad" anchor="start">pools pile up: “too many clients”</Text>

      <Text x={300} y={16} size={12} weight={700} tone="good">one client on globalThis</Text>
      {[0, 1, 2, 3].map((i) => (
        <Text key={i} x={236} y={44 + i * 36} size={11} tone="subtle" anchor="start">reload {i + 1}</Text>
      ))}
      <Box x={296} y={50} w={92} h={50} tone="good" label="1 client" sub="pool of 5" size={12} subSize={11} />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[286, 40 + i * 36]} to={[296, 70]} tone="good" />
      ))}
      <Text x={300} y={188} size={11} tone="good">reused: the pool stays one size</Text>
    </Diagram>
  );
}
