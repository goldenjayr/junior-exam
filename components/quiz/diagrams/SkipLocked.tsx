import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** FOR UPDATE SKIP LOCKED: workers pass over rows another worker holds instead of waiting. */
export default function SkipLocked({ className }: QuizDiagramProps) {
  return (
    <Diagram height={210} className={className}>
      <Box x={10} y={22} w={88} h={40} tone="focus" label="Worker A" size={12} />
      <Box x={10} y={104} w={88} h={40} tone="focus" label="Worker B" size={12} />
      <Text x={254} y={16} size={12} weight={700}>jobs</Text>
      {[
        ["job 1", "locked by A", "bad"],
        ["job 2", "now locked by B", "good"],
        ["job 3", "free", "base"],
      ].map(([a, b, t], i) => (
        <Box key={a} x={190} y={22 + i * 50} w={130} h={40} tone={t as "bad" | "good" | "base"} dashed={t === "bad"} label={a} sub={b} size={12} subSize={11} />
      ))}
      <Arrow from={[98, 42]} to={[188, 42]} tone="focus" label="locks it" labelAt={[142, 36]} />
      <Arrow from={[98, 116]} to={[188, 54]} tone="bad" dashed label="skip" labelAt={[134, 78]} />
      <Arrow from={[98, 130]} to={[188, 92]} tone="good" label="takes next" labelAt={[128, 146]} />
      <Text x={328} y={40} size={11} tone="subtle" anchor="start">then marked</Text>
      <Text x={328} y={54} size={11} tone="subtle" anchor="start">running</Text>
      <Text x={200} y={192} size={12} tone="subtle">begin → lock → mark → commit; do the slow work after the commit</Text>
    </Diagram>
  );
}
