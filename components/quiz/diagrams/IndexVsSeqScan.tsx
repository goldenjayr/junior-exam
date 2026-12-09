import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** B-tree index lookup reads a few pages; a seq scan reads every row (and may need a sort). */
export default function IndexVsSeqScan({ className }: QuizDiagramProps) {
  const leaves = ["10", "30", "60", "90"];
  return (
    <Diagram height={214} className={className}>
      <Text x={98} y={16} size={12} weight={700} tone="focus">Index scan: find 60</Text>
      <Box x={74} y={26} w={48} h={26} tone="focus" label="50" size={12} />
      <Box x={24} y={72} w={48} h={26} label="20" size={12} />
      <Box x={124} y={72} w={48} h={26} tone="focus" label="80" size={12} />
      {leaves.map((v, i) => (
        <Box key={v} x={6 + i * 47} y={120} w={40} h={24} tone={i === 2 ? "focus" : "muted"} label={v} size={12} />
      ))}
      <Arrow from={[90, 52]} to={[54, 70]} tone="muted" />
      <Arrow from={[108, 52]} to={[142, 70]} tone="focus" label="> 50" labelAt={[146, 60]} />
      <Arrow from={[142, 98]} to={[124, 118]} tone="focus" />
      <Text x={98} y={166} size={12} tone="subtle">walk the tree,</Text>
      <Text x={98} y={182} size={12} tone="subtle">read only matching rows,</Text>
      <Text x={98} y={198} size={12} tone="subtle">already in index order</Text>

      <Text x={298} y={16} size={12} weight={700} tone="bad">Seq scan + sort</Text>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={232} y={24 + i * 17} width={110} height={13} rx={3} className="fill-card stroke-border-strong" strokeWidth={1} />
      ))}
      <Arrow from={[356, 24]} to={[356, 140]} tone="bad" />
      <Text x={376} y={86} size={12} tone="bad">all</Text>
      <Box x={232} y={150} w={110} h={26} tone="bad" label="Sort" size={12} />
      <Text x={288} y={198} size={12} tone="subtle">every row, then sort</Text>
    </Diagram>
  );
}
