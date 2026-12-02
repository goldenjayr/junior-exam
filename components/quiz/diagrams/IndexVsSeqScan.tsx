import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** B-tree index lookup reads a few pages; a seq scan reads every row (and may need a sort). */
export default function IndexVsSeqScan({ className }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      <Text x={98} y={16} size={12} weight={700} tone="focus">Index scan</Text>
      <Box x={74} y={24} w={48} h={24} tone="focus" />
      <Box x={24} y={70} w={48} h={24} />
      <Box x={124} y={70} w={48} h={24} tone="focus" />
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} x={6 + i * 47} y={118} w={40} h={22} tone={i === 2 ? "focus" : "muted"} />
      ))}
      <Arrow from={[90, 48]} to={[52, 68]} tone="muted" />
      <Arrow from={[108, 48]} to={[144, 68]} tone="focus" />
      <Arrow from={[148, 94]} to={[121, 116]} tone="focus" />
      <Text x={98} y={164} size={11} tone="subtle">walk the tree,</Text>
      <Text x={98} y={180} size={11} tone="subtle">read only matching rows,</Text>
      <Text x={98} y={196} size={11} tone="subtle">already in index order</Text>

      <Text x={298} y={16} size={12} weight={700} tone="bad">Seq scan + sort</Text>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={232} y={24 + i * 17} width={110} height={13} rx={3} className="fill-card stroke-border-strong" strokeWidth={1} />
      ))}
      <Arrow from={[356, 24]} to={[356, 140]} tone="bad" />
      <Text x={372} y={86} size={11} tone="bad">all</Text>
      <Box x={232} y={150} w={110} h={26} tone="bad" label="Sort" size={12} />
      <Text x={298} y={196} size={11} tone="subtle">every row, then sort</Text>
    </Diagram>
  );
}
