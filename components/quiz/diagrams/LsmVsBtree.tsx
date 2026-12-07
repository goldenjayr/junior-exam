import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** LSM: append in memory, flush sorted files, merge. B-tree: update pages in place. */
export default function LsmVsBtree({ className }: QuizDiagramProps) {
  return (
    <Diagram height={262} className={className}>
      <Text x={98} y={16} size={12} weight={700}>LSM tree (Cassandra)</Text>
      <Box x={24} y={26} w={148} h={32} tone="focus" size={12} label="Memtable" sub="sorted, in memory" subSize={11} />
      <Arrow from={[98, 58]} to={[98, 86]} label="flush" labelAt={[124, 76]} />
      <Box x={24} y={88} w={68} h={26} size={11} label="file 1" />
      <Box x={104} y={88} w={68} h={26} size={11} label="file 2" />
      <Text x={98} y={132} size={11} tone="subtle">new sorted files, never edited</Text>
      <Arrow from={[98, 138]} to={[98, 160]} tone="muted" label="merge" labelAt={[128, 154]} />
      <Box x={44} y={162} w={108} h={26} tone="good" size={11} label="merged file" />
      <Text x={98} y={206} size={11} tone="good">writes: fast, append only</Text>
      <Text x={98} y={222} size={11} tone="bad">reads: check several files</Text>

      <line x1={200} x2={200} y1={10} y2={230} className="stroke-border" strokeWidth={1} />

      <Text x={300} y={16} size={12} weight={700}>B-tree (Postgres)</Text>
      <Box x={268} y={26} w={64} h={26} tone="focus" size={11} label="root" />
      <Box x={222} y={74} w={56} h={26} size={11} label="page" />
      <Box x={322} y={74} w={56} h={26} tone="focus" size={11} label="page" />
      <Arrow from={[290, 52]} to={[256, 72]} tone="muted" />
      <Arrow from={[310, 52]} to={[348, 72]} tone="focus" />
      {[0, 1, 2].map((i) => (
        <Box key={i} x={308 + i * 24} y={124} w={22} h={22} tone={i === 1 ? "focus" : "muted"} />
      ))}
      <Arrow from={[350, 100]} to={[344, 122]} tone="focus" />
      <Text x={300} y={166} size={11} tone="subtle">full page splits in two</Text>
      <Text x={300} y={206} size={11} tone="good">reads: short, predictable walk</Text>
      <Text x={300} y={222} size={11} tone="bad">writes: update a page in place</Text>

      <Text x={200} y={250} size={12} weight={700}>write-heavy → lean LSM · read-heavy → lean B-tree</Text>
    </Diagram>
  );
}
