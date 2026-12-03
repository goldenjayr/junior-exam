import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Closed → (failures) → Open → (cool-down) → Half-open → success: Closed / failure: Open. */
export default function CircuitBreaker({ className }: QuizDiagramProps) {
  return (
    <Diagram height={220} className={className}>
      <Box x={8} y={72} w={100} h={56} tone="good" label="Closed" sub="calls pass" />
      <Box x={150} y={72} w={100} h={56} tone="bad" label="Open" sub="fails fast" />
      <Box x={292} y={72} w={100} h={56} tone="focus" label="Half-open" sub="trial calls" />

      <Arrow from={[70, 72]} via={[129, 22]} to={[186, 70]} tone="bad" label="failures pile up" labelAt={[129, 34]} />
      <Arrow from={[214, 72]} via={[271, 22]} to={[328, 70]} label="cool-down ends" labelAt={[271, 34]} />
      <Arrow from={[292, 112]} to={[252, 112]} tone="bad" label="fails" labelAt={[272, 104]} />
      <Arrow from={[342, 128]} via={[200, 200]} to={[60, 130]} tone="good" label="trial calls succeed" labelAt={[200, 180]} />

      <Text x={200} y={210} size={11} tone="subtle">Open spares the dependency and the caller’s threads</Text>
    </Diagram>
  );
}
