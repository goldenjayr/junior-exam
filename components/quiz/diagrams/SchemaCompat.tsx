import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** During a rolling deploy, v1 and v2 code both read the same messages. */
export default function SchemaCompat({ className }: QuizDiagramProps) {
  return (
    <Diagram height={250} className={className}>
      <Text x={200} y={16} size={12} weight={700}>Rolling deploy: old and new run side by side</Text>
      <Box x={8} y={30} w={110} h={44} size={12} label="Servers v1" sub="old code" subSize={11} />
      <Box x={282} y={30} w={110} h={44} tone="focus" size={12} label="Servers v2" sub="new code" subSize={11} />
      <Box x={140} y={96} w={120} h={44} tone="muted" size={12} label="Shared data" sub="messages, rows" subSize={11} />
      <Arrow from={[63, 74]} to={[150, 96]} tone="muted" />
      <Arrow from={[337, 74]} to={[250, 96]} tone="focus" />

      <Box x={8} y={160} w={186} h={50} tone="good" size={12} label="Backward compatible" sub="new code reads OLD data" subSize={11} />
      <Box x={206} y={160} w={186} h={50} tone="good" size={12} label="Forward compatible" sub="old code reads NEW data" subSize={11} />
      <Text x={200} y={232} size={11} tone="subtle">Protobuf and Avro are built for this: add optional fields</Text>
      <Text x={200} y={246} size={11} tone="subtle">only, never reuse or renumber an old field</Text>
    </Diagram>
  );
}
