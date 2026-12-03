import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Parallelise only work that is independent in both files and results. */
export default function TaskGraph({ className }: QuizDiagramProps) {
  return (
    <Diagram height={204} className={className}>
      <Text x={10} y={50} size={12} weight={700} anchor="start">Agent A</Text>
      <Box x={84} y={30} w={130} h={34} tone="focus" label="1 · add column" sub="+ migration" size={12} subSize={11} />
      <Arrow from={[214, 47]} to={[238, 47]} tone="focus" />
      <Box x={238} y={30} w={140} h={34} tone="focus" label="2 · API endpoint" sub="reads that column" size={12} subSize={11} />
      <Text x={84} y={84} size={11} tone="focus" anchor="start">2 needs 1&apos;s column, so they must run in order</Text>
      <Text x={10} y={116} size={12} weight={700} anchor="start">Agent B</Text>
      <Box x={84} y={98} w={130} h={34} label="3 · CLI docs" sub="unrelated" size={12} subSize={11} />
      <Text x={10} y={160} size={12} weight={700} anchor="start">Agent C</Text>
      <Box x={84} y={142} w={130} h={34} label="4 · footer CSS fix" sub="unrelated" size={12} subSize={11} />
      <Text x={300} y={130} size={12} weight={700} tone="good">3 and 4 run in parallel</Text>
      <Text x={200} y={198} size={11} tone="subtle">separate worktrees stop file clashes, not dependencies between tasks</Text>
    </Diagram>
  );
}
