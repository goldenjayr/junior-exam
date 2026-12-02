import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Variables hold references: aliasing, and shallow copies that still share nested objects. */
export default function References({ className }: QuizDiagramProps) {
  return (
    <Diagram height={222} className={className}>
      <Text x={44} y={18} size={11} tone="subtle">names</Text>
      <Text x={210} y={18} size={11} tone="subtle">objects in memory</Text>
      <Box x={16} y={30} w={56} h={34} label="a" />
      <Box x={16} y={80} w={56} h={34} label="same" size={12} />
      <Box x={16} y={148} w={56} h={34} label="b" />
      <Box x={140} y={36} w={124} h={70} label="{ x, nested }" sub="one object" size={12} />
      <Box x={140} y={140} w={124} h={50} label="{ x, nested }" sub="new outer object" size={12} />
      <Box x={300} y={90} w={88} h={54} tone="focus" label="nested" sub="{ … }" />
      <Arrow from={[72, 47]} to={[138, 60]} />
      <Arrow from={[72, 97]} to={[138, 84]} label="same = a" labelAt={[106, 112]} />
      <Arrow from={[72, 165]} to={[138, 165]} label="b = { ...a }" labelAt={[105, 158]} />
      <Arrow from={[264, 80]} to={[298, 104]} tone="focus" />
      <Arrow from={[264, 160]} to={[298, 132]} tone="focus" label="still shared" labelAt={[334, 168]} />
      <Text x={200} y={212} size={11} tone="subtle">
        Spread copies one level; structuredClone copies all the way down
      </Text>
    </Diagram>
  );
}
