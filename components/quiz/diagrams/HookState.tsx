import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** A custom hook shares logic, never state: every call gets its own copy. */
export default function HookState({ className }: QuizDiagramProps) {
  return (
    <Diagram height={206} className={className}>
      <Box x={110} y={12} w={180} h={40} tone="focus" label="useOnlineStatus()" sub="the shared logic" size={13} />
      <Arrow from={[160, 54]} to={[110, 98]} tone="focus" label="called here" labelAt={[78, 80]} />
      <Arrow from={[240, 54]} to={[290, 98]} tone="focus" label="and here" labelAt={[326, 80]} />
      {[20, 210].map((x, i) => (
        <g key={x}>
          <rect x={x} y={102} width={170} height={78} rx={10} className="fill-card stroke-border-strong" strokeWidth={1.5} />
          <Text x={x + 85} y={122} size={13} weight={700}>{i === 0 ? "Header" : "Footer"}</Text>
          <Box x={x + 12} y={132} w={146} h={38} tone="muted" label="online" sub="its own state + listeners" size={12} />
        </g>
      ))}
      <Text x={200} y={200} size={12} weight={700}>logic is shared, state is not</Text>
    </Diagram>
  );
}
