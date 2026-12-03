import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

function Panel({ x, title, tone, shape, left, right }: { x: number; title: string; tone: "good" | "bad"; shape: string; left: string; right: string }) {
  return (
    <g>
      <Text x={x + 88} y={16} size={12} weight={700} tone={tone}>{title}</Text>
      <Box x={x + 14} y={26} w={148} h={34} label={shape} size={12} />
      <Arrow from={[x + 88, 62]} to={[x + 88, 82]} />
      <Box x={x + 4} y={84} w={168} h={34} tone="focus" label='if (e.type === "click")' size={11} />
      <Arrow from={[x + 50, 120]} to={[x + 40, 144]} tone={tone} label="true" labelAt={[x + 22, 136]} />
      <Arrow from={[x + 126, 120]} to={[x + 136, 144]} tone={tone} label="false" labelAt={[x + 158, 136]} />
      <Box x={x + 2} y={146} w={78} h={34} tone={tone} label={left} size={12} />
      <Box x={x + 94} y={146} w={78} h={34} tone={tone} label={right} size={12} />
    </g>
  );
}

/** Narrowing needs a discriminant with different literal types in each member. */
export default function NarrowingFlow({ className }: QuizDiagramProps) {
  return (
    <Diagram height={228} className={className}>
      <Panel x={8} title='type: "click" | "key"' tone="good" shape="Click | Key" left="Click" right="Key" />
      <Panel x={206} title="type: string" tone="bad" shape="Click | Key" left="Click | Key" right="Click | Key" />
      <Text x={98} y={202} size={12} tone="good">each branch is one member</Text>
      <Text x={296} y={202} size={12} tone="bad">nothing ruled out: e.x errors</Text>
      <Text x={200} y={222} size={11} tone="subtle">a type guard is real runtime code whose result narrows the type</Text>
    </Diagram>
  );
}
