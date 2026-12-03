import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Write goes to the primary, the next read hits a lagging replica (old value); read-your-writes reads the primary. */
export default function ReplicationLag({ className }: QuizDiagramProps) {
  return (
    <Diagram height={226} className={className}>
      <Box x={40} y={92} w={70} h={48} label="User" />
      <Box x={230} y={40} w={120} h={50} label="Primary" sub="name = B" />
      <Box x={230} y={150} w={120} h={50} tone="bad" label="Replica" sub="name = A (old)" />

      <Arrow from={[110, 104]} to={[228, 70]} label="1. write B" labelAt={[160, 78]} />
      <Arrow from={[110, 128]} to={[228, 172]} tone="bad" label="2. read → A" labelAt={[150, 170]} />
      <Arrow from={[290, 90]} to={[290, 148]} tone="muted" dashed label="async, lags" labelAt={[332, 124]} />
      <Arrow from={[75, 92]} via={[120, 14]} to={[262, 38]} tone="good" label="fix: read here → B" labelAt={[132, 30]} />

      <Text x={200} y={220} size={12} tone="bad">without the fix, the user’s own change seems to vanish</Text>
    </Diagram>
  );
}
