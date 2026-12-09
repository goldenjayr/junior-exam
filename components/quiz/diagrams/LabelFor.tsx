import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** for points at an id. name is only the key used when the form is submitted. */
export default function LabelFor({ className }: QuizDiagramProps) {
  return (
    <Diagram height={192} className={className}>
      <Text x={100} y={18} size={12} weight={700} tone="bad">Clicking the label does nothing</Text>
      <Box x={20} y={34} w={160} h={34} label={'<label for="email">'} size={12} />
      <Box x={20} y={112} w={160} h={34} tone="bad" dashed label={'<input name="email">'} size={12} />
      <Arrow from={[100, 70]} to={[100, 110]} tone="bad" dashed />
      <Text x={112} y={96} size={12} weight={700} tone="bad" anchor="start">no id to match</Text>
      <Text x={100} y={172} size={12} tone="subtle">name is the form key, not a link</Text>

      <Text x={300} y={18} size={12} weight={700} tone="good">Clicking the label focuses it</Text>
      <Box x={220} y={34} w={160} h={34} label={'<label for="email">'} size={12} />
      <Box x={220} y={112} w={160} h={34} tone="good" label={'<input id="email">'} size={12} />
      <Arrow from={[300, 70]} to={[300, 110]} tone="good" />
      <Text x={360} y={96} size={12} weight={700} tone="good" anchor="end">same id</Text>
      <Text x={300} y={172} size={12} tone="subtle">for takes a bare id, no #</Text>
    </Diagram>
  );
}
