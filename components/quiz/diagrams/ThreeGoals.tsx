import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Box, Diagram, Text } from "./kit";

/** Reliable / scalable / maintainable pull against each other. */
export default function ThreeGoals({ className }: QuizDiagramProps) {
  return (
    <Diagram height={252} className={className}>
      <polygon points="120,50 56,180 184,180" className="fill-violet-500/10 stroke-violet-500" strokeWidth={1.5} strokeDasharray="5 4" />
      <Box x={44} y={8} w={152} h={40} tone="good" label="Reliable" sub="works when things fail" />
      <Box x={4} y={182} w={112} h={40} tone="focus" label="Scalable" sub="100 → 12M users" />
      <Box x={124} y={182} w={116} h={40} label="Maintainable" sub="easy to change" />
      <Text x={120} y={148} size={12} weight={700} tone="focus">every design</Text>
      <Text x={120} y={164} size={12} weight={700} tone="focus">call trades them</Text>

      <line x1={252} x2={252} y1={8} y2={222} className="stroke-border" strokeWidth={1} />
      <Text x={326} y={20} size={11} weight={700} tone="subtle">Example choice</Text>
      <Box x={264} y={28} w={128} h={34} label="+10 servers" />
      <Text x={328} y={84} size={11} tone="good">helps: scalable</Text>
      <Text x={328} y={100} size={11} tone="bad">hurts: more to break</Text>
      <Text x={328} y={116} size={11} tone="bad">and more to run</Text>

      <Text x={328} y={156} size={11} weight={700} tone="subtle">Ask for each choice:</Text>
      <Text x={328} y={174} size={11} tone="good">which goal does it help?</Text>
      <Text x={328} y={192} size={11} tone="bad">which one does it hurt?</Text>
      <Text x={200} y={244} size={11} tone="subtle">Maintainable also means an AI agent can work in the code</Text>
    </Diagram>
  );
}
