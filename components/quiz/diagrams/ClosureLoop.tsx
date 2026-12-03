import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** var shares one binding across the loop; let makes a new one per iteration. */
export default function ClosureLoop({ className }: QuizDiagramProps) {
  const cb = (x: number, y: number, n: number) => <Box key={`c${x}${y}`} x={x} y={y} w={84} h={30} tone="muted" label={`timer ${n}`} sub="log(i)" size={11} subSize={11} />;
  return (
    <Diagram height={232} className={className}>
      <Text x={10} y={16} size={12} weight={700} anchor="start">var: one shared i</Text>
      {[0, 1, 2].map((n) => cb(10 + n * 96, 26, n + 1))}
      <Box x={130} y={96} w={140} h={34} tone="bad" label="i = 3" sub="after the loop ends" size={13} subSize={11} />
      {[0, 1, 2].map((n) => (
        <Arrow key={n} from={[52 + n * 96, 58]} to={[200, 94]} tone="muted" />
      ))}
      <Text x={380} y={116} size={13} weight={700} tone="bad" anchor="end">3 3 3</Text>

      <Text x={10} y={152} size={12} weight={700} anchor="start">let: a new i each iteration</Text>
      {[0, 1, 2].map((n) => (
        <g key={n}>
          {cb(10 + n * 96, 162, n + 1)}
          <Arrow from={[52 + n * 96, 194]} to={[52 + n * 96, 204]} tone="good" />
          <Box x={10 + n * 96} y={206} w={84} h={22} tone="good" label={`i = ${n}`} size={12} />
        </g>
      ))}
      <Text x={380} y={170} size={13} weight={700} tone="good" anchor="end">0 1 2</Text>
    </Diagram>
  );
}
