import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const shards = [
  { x: 8, label: "Shard 1", sub: "10% of load" },
  { x: 106, label: "Shard 2", sub: "hot key: 70%", hot: true },
  { x: 204, label: "Shard 3", sub: "10% of load" },
  { x: 302, label: "Shard 4", sub: "10% of load" },
];

/** Hashing spreads keys evenly, not load: one hot key pins most traffic on one shard. Line weight = traffic. */
export default function HotPartition({ className }: QuizDiagramProps) {
  return (
    <Diagram height={200} className={className}>
      <Box x={140} y={10} w={120} h={38} label="hash(key)" size={12} />
      {shards.map((s) => (
        <Arrow key={s.label} from={[200, 48]} to={[s.x + 45, s.hot ? 100 : 106]} tone={s.hot ? "focus" : "muted"} width={s.hot ? 6 : 1.25} />
      ))}
      {shards.map((s) => (
        <Box key={s.label} x={s.x} y={110} w={90} h={56} tone={s.hot ? "focus" : "base"} label={s.label} sub={s.sub} size={12} />
      ))}
      <Text x={200} y={190} size={12} tone="subtle">even keys ≠ even load (line weight = traffic)</Text>
    </Diagram>
  );
}
