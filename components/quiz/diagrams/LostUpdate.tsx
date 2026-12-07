import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Two readers see 1,500; the stale one overdraws. A transaction serializes them. */
export default function LostUpdate({ className }: QuizDiagramProps) {
  return (
    <Diagram height={268} className={className}>
      <Text x={200} y={14} size={12} weight={700} tone="bad">Without a transaction</Text>
      <Text x={36} y={42} size={11} weight={700}>ATM</Text>
      <Text x={36} y={92} size={11} weight={700}>Phone</Text>
      <Box x={66} y={26} w={80} h={30} size={11} label="1 read 1,500" />
      <Box x={156} y={26} w={100} h={30} size={11} tone="focus" label="3 write 1,300" />
      <Box x={66} y={76} w={80} h={30} size={11} label="2 read 1,500" />
      <Box x={266} y={76} w={126} h={30} size={11} tone="bad" label="4 withdraw 1,500" />
      <Arrow from={[106, 56]} to={[106, 74]} tone="muted" dashed />
      <Text x={200} y={130} size={11} tone="bad">phone acted on a stale balance → real balance −200</Text>

      <line x1={10} x2={390} y1={146} y2={146} className="stroke-border" strokeWidth={1} />
      <Text x={200} y={164} size={12} weight={700} tone="good">With a transaction (lock or serialize)</Text>
      <Box x={8} y={176} w={110} h={34} tone="good" size={11} label="ATM: read, write" sub="locks the row" subSize={11} />
      <Box x={150} y={176} w={110} h={34} tone="muted" size={11} label="Phone waits" sub="blocked" subSize={11} />
      <Box x={292} y={176} w={100} h={34} tone="good" size={11} label="Phone re-reads" sub="sees 1,300" subSize={11} />
      <Arrow from={[118, 193]} to={[148, 193]} tone="muted" />
      <Arrow from={[260, 193]} to={[290, 193]} tone="muted" />
      <Text x={200} y={236} size={11} tone="good">the over-withdraw is refused: balance stays ≥ 0</Text>
      <Text x={200} y={256} size={11} tone="subtle">test two at the same time, this bug hides when one person clicks</Text>
    </Diagram>
  );
}
