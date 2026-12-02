import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const phases = [
  ["Timers", "setTimeout"],
  ["Pending", "deferred I/O"],
  ["Poll", "I/O callbacks"],
  ["Check", "immediates"],
  ["Close", "on close"],
] as const;

/** Node event loop phases, with nextTick/microtasks drained after every callback. */
export default function NodeEventLoop({ className }: QuizDiagramProps) {
  return (
    <Diagram height={226} className={className}>
      <Box x={10} y={12} w={380} h={36} tone="focus" label="after each callback: nextTick queue, then microtasks" size={12} />
      {phases.map(([label, sub], i) => (
        <Box key={label} x={10 + i * 78} y={70} w={68} h={56} label={label} sub={sub} size={13} subSize={10} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[78 + i * 78, 98]} to={[88 + i * 78, 98]} />
      ))}
      <Arrow from={[356, 128]} via={[200, 196]} to={[44, 128]} label="next loop iteration" labelAt={[200, 188]} />
      <Text x={200} y={218} size={12} tone="bad">
        CPU-heavy or sync code (readFileSync, big loops) stalls every phase
      </Text>
    </Diagram>
  );
}
