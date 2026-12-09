import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Two readers see 1,500; the stale one overdraws. A transaction serializes them. */
export default function LostUpdate({ className }: QuizDiagramProps) {
  return (
    <Diagram height={270} className={className}>
      <Text x={200} y={14} size={12} weight={700} tone="bad">Without a transaction (balance 1,500)</Text>
      <Text x={26} y={46} size={12} weight={700}>ATM</Text>
      <Text x={26} y={96} size={12} weight={700}>Phone</Text>
      <Box x={54} y={26} w={86} h={30} size={12} label="1 read 1,500" />
      <Box x={150} y={26} w={128} h={30} size={12} tone="focus" label="3 take 200 → 1,300" />
      <Box x={54} y={76} w={86} h={30} size={12} label="2 read 1,500" />
      <Box x={288} y={76} w={104} h={30} size={12} tone="bad" label="4 take 1,500" />
      <Arrow from={[97, 56]} to={[97, 74]} tone="muted" dashed />
      <Text x={200} y={130} size={11} tone="bad">phone acted on a stale balance → real balance −200</Text>

      <line x1={10} x2={390} y1={146} y2={146} className="stroke-border" strokeWidth={1} />
      <Text x={200} y={164} size={12} weight={700} tone="good">With a transaction (lock or serialize)</Text>
      <Box x={6} y={176} w={118} h={36} tone="good" size={12} label="ATM: read, write" sub="locks the row" subSize={11} />
      <Box x={141} y={176} w={118} h={36} tone="muted" size={12} label="Phone waits" sub="blocked" subSize={11} />
      <Box x={276} y={176} w={118} h={36} tone="good" size={12} label="Phone re-reads" sub="sees 1,300" subSize={11} />
      <Arrow from={[124, 194]} to={[139, 194]} tone="muted" />
      <Arrow from={[259, 194]} to={[274, 194]} tone="muted" />
      <Text x={200} y={236} size={11} tone="good">the over-withdraw is refused: balance stays ≥ 0</Text>
      <Text x={200} y={258} size={11} tone="subtle">test with two at once: this bug hides when one person clicks</Text>
    </Diagram>
  );
}
