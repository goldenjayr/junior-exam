import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Reliable / scalable / maintainable pull against each other. */
export default function ThreeGoals({ className }: QuizDiagramProps) {
  return (
    <Diagram height={250} className={className}>
      <polygon points="120,48 40,176 200,176" className="fill-violet-500/10 stroke-violet-500" strokeWidth={1.5} strokeDasharray="5 4" />
      <Box x={70} y={8} w={100} h={38} tone="good" label="Reliable" sub="works when things fail" size={13} subSize={11} />
      <Box x={4} y={180} w={100} h={38} tone="focus" label="Scalable" sub="100 → 12M users" />
      <Box x={136} y={180} w={104} h={38} label="Maintainable" sub="easy to change" size={12} />
      <Text x={120} y={134} size={12} weight={700} tone="focus">every design</Text>
      <Text x={120} y={150} size={12} weight={700} tone="focus">call trades them</Text>

      <Box x={262} y={20} w={134} h={72} tone="bad" label="+10 servers" sub="scale ↑" size={13} />
      <Text x={329} y={80} size={11} tone="bad">more to break, run</Text>
      <Arrow from={[262, 56]} to={[236, 56]} tone="muted" dashed />
      <Text x={329} y={116} size={11} weight={700} tone="subtle">Ask for each choice:</Text>
      <Text x={329} y={134} size={11} tone="good">which goal does it help?</Text>
      <Text x={329} y={152} size={11} tone="bad">which one does it hurt?</Text>
      <Text x={200} y={242} size={11} tone="subtle">Maintainable also means an AI agent can work in the code</Text>
    </Diagram>
  );
}
