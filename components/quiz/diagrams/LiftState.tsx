import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Two copies drift apart; one owner in the parent keeps siblings in sync. */
export default function LiftState({ className }: QuizDiagramProps) {
  return (
    <Diagram height={204} className={className}>
      <Text x={96} y={16} size={12} weight={700} tone="bad">Each keeps its own copy</Text>
      <Box x={10} y={34} w={86} h={50} tone="bad" dashed label="A" sub='filter = "a"' size={13} />
      <Box x={106} y={34} w={86} h={50} tone="bad" dashed label="B" sub='filter = "b"' size={13} />
      <Text x={101} y={112} size={12} tone="bad">out of sync</Text>

      <Text x={298} y={16} size={12} weight={700} tone="good">One owner in the parent</Text>
      <Box x={246} y={30} w={104} h={40} tone="focus" label="Parent" sub='filter = "a"' size={13} />
      <Box x={212} y={116} w={80} h={40} label="A" size={13} />
      <Box x={304} y={116} w={80} h={40} label="B" size={13} />
      <Arrow from={[280, 72]} to={[256, 114]} tone="focus" label="props" labelAt={[238, 98]} />
      <Arrow from={[316, 72]} to={[340, 114]} tone="focus" label="props" labelAt={[362, 98]} />
      <Text x={298} y={178} size={12} tone="subtle">children call onChange to update it</Text>
    </Diagram>
  );
}
