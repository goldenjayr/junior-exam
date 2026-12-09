import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** One front door spreading requests over identical app copies, skipping an unhealthy one. */
export default function LoadBalancer({ className, blankFocus }: QuizDiagramProps) {
  return (
    <Diagram height={196} className={className}>
      <Box x={8} y={66} w={72} h={50} label="Clients" sub="one address" />
      <Arrow from={[80, 91]} to={[124, 91]} width={3.5} />
      <Box
        x={126}
        y={56}
        w={104}
        h={70}
        tone="focus"
        label={blankFocus ? "?" : "Load balancer"}
        sub={blankFocus ? undefined : "picks an app"}
        size={blankFocus ? 18 : 13}
      />

      <Box x={290} y={10} w={102} h={46} label="App 1" sub="healthy" />
      <Box x={290} y={68} w={102} h={46} label="App 2" sub="healthy" />
      <Box x={290} y={126} w={102} h={46} tone="bad" label="App 3" sub="unhealthy" />
      <Arrow from={[230, 78]} to={[288, 36]} />
      <Arrow from={[230, 91]} to={[288, 91]} />
      <line x1={230} y1={104} x2={288} y2={146} className="stroke-red-500" strokeWidth={1.75} strokeDasharray="5 4" />
      <Text x={262} y={112} size={14} weight={700} tone="bad">✕</Text>
      <Text x={240} y={152} size={11} tone="bad">skipped</Text>
      <Text x={200} y={190} size={12} tone="subtle">Requests go only to copies that pass their health check</Text>
    </Diagram>
  );
}
