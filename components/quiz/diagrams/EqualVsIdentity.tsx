import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** == compares contents; is compares whether it's the very same object. */
export default function EqualVsIdentity({ className }: QuizDiagramProps) {
  return (
    <Diagram height={178} className={className}>
      <Box x={10} y={24} w={56} h={34} label="a" size={14} />
      <Box x={10} y={104} w={56} h={34} label="b" size={14} />
      <Arrow from={[66, 41]} to={[150, 41]} />
      <Arrow from={[66, 121]} to={[150, 121]} />
      <Box x={150} y={22} w={110} h={38} tone="focus" label="[1, 2]" sub="one list object" size={14} />
      <Box x={150} y={102} w={110} h={38} tone="focus" label="[1, 2]" sub="another list object" size={14} />
      <line x1={205} y1={64} x2={205} y2={98} className="stroke-emerald-600" strokeWidth={2} />
      <Text x={278} y={84} size={12} weight={700} tone="good" anchor="start">a == b  →  True</Text>
      <Text x={278} y={102} size={11} tone="subtle" anchor="start">same contents</Text>
      <Text x={278} y={122} size={12} weight={700} tone="bad" anchor="start">a is b  →  False</Text>
      <Text x={278} y={138} size={11} tone="subtle" anchor="start">different objects</Text>
      <Text x={200} y={170} size={12} tone="subtle">keep the is operator for None and other singletons</Text>
    </Diagram>
  );
}
