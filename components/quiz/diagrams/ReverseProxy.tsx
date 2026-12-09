import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** The proxy is the only public door; app processes stay on the private side. */
export default function ReverseProxy({ className }: QuizDiagramProps) {
  return (
    <Diagram height={188} className={className}>
      <Box x={8} y={62} w={88} h={50} label="Internet" sub="visitors" />

      <Box x={132} y={52} w={112} h={70} tone="focus" label="Reverse proxy" sub="one public door" />

      <rect x={268} y={8} width={124} height={156} rx={10} className="fill-card-muted stroke-border-strong" strokeDasharray="5 4" strokeWidth={1.5} />
      <Text x={330} y={26} size={11} weight={700} tone="subtle">private network</Text>
      <Box x={282} y={38} w={96} h={50} label="App 1" sub="process" />
      <Box x={282} y={100} w={96} h={50} label="App 2" sub="process" />

      <Arrow from={[96, 87]} to={[130, 87]} />
      <Arrow from={[244, 80]} to={[280, 64]} />
      <Arrow from={[244, 94]} to={[280, 122]} />

      <Text x={200} y={182} size={12} tone="subtle">Shared chores happen once, at the door, not in every app</Text>
    </Diagram>
  );
}
