import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** var shares one binding across the loop; let makes a new one per iteration. */
export default function ClosureLoop({ className }: QuizDiagramProps) {
  const cb = (x: number, y: number, n: number) => <Box key={`c${x}${y}`} x={x} y={y} w={84} h={38} tone="muted" label={`timer ${n}`} sub="log(i)" size={12} subSize={11} />;
  return (
    <Diagram height={256} className={className}>
      <Text x={10} y={16} size={12} weight={700} anchor="start">var: one shared i</Text>
      {[0, 1, 2].map((n) => cb(10 + n * 96, 24, n + 1))}
      {[0, 1, 2].map((n) => (
        <Arrow key={n} from={[52 + n * 96, 62]} to={[200, 96]} tone="muted" />
      ))}
      <Box x={130} y={98} w={140} h={38} tone="bad" label="i = 3" sub="after the loop ends" size={13} subSize={11} />
      <Text x={390} y={114} size={12} tone="subtle" anchor="end">prints</Text>
      <Text x={390} y={132} size={14} weight={700} tone="bad" anchor="end">3 3 3</Text>

      <Text x={10} y={166} size={12} weight={700} anchor="start">let: a new i each iteration</Text>
      {[0, 1, 2].map((n) => (
        <g key={n}>
          {cb(10 + n * 96, 174, n + 1)}
          <Arrow from={[52 + n * 96, 212]} to={[52 + n * 96, 224]} tone="good" />
          <Box x={10 + n * 96} y={226} w={84} h={26} tone="good" label={`i = ${n}`} size={12} />
        </g>
      ))}
      <Text x={390} y={222} size={12} tone="subtle" anchor="end">prints</Text>
      <Text x={390} y={240} size={14} weight={700} tone="good" anchor="end">0 1 2</Text>
    </Diagram>
  );
}
