import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** REST for public clients, gRPC between internal services, a queue to buffer slow or flaky work. */
export default function ServiceComms({ className }: QuizDiagramProps) {
  return (
    <Diagram height={262} className={className}>
      <Text x={8} y={16} size={12} weight={700} anchor="start">REST over HTTP · public APIs</Text>
      <Box x={8} y={24} w={90} h={30} size={12} label="Browser" />
      <Box x={290} y={24} w={102} h={30} size={12} label="Service" />
      <Arrow from={[98, 39]} to={[288, 39]} label="JSON, readable" labelAt={[193, 33]} />

      <line x1={8} x2={392} y1={70} y2={70} className="stroke-border" strokeWidth={1} />
      <Text x={8} y={88} size={12} weight={700} anchor="start">gRPC · internal, speed matters</Text>
      <Box x={8} y={96} w={90} h={30} size={12} label="Service A" />
      <Box x={290} y={96} w={102} h={30} size={12} label="Service B" />
      <Arrow from={[98, 111]} to={[288, 111]} tone="focus" label="compact binary" labelAt={[193, 105]} />

      <line x1={8} x2={392} y1={142} y2={142} className="stroke-border" strokeWidth={1} />
      <Text x={8} y={160} size={12} weight={700} anchor="start">Queue (Kafka) · buffer and decouple</Text>
      <Box x={8} y={168} w={76} h={30} size={12} label="Service A" />
      <Box x={130} y={168} w={140} h={30} tone="focus" size={12} label="m3 m2 m1" sub="" />
      <Box x={316} y={168} w={76} h={30} tone="bad" size={12} label="Worker B" />
      <Arrow from={[84, 183]} to={[128, 183]} label="send" labelAt={[106, 177]} />
      <Arrow from={[270, 183]} to={[314, 183]} tone="muted" dashed />
      <Text x={200} y={216} size={11} tone="bad">B down or overloaded? messages wait in line, not lost</Text>
      <Text x={200} y={236} size={11} tone="good">A answers the user right away, B works in the background</Text>
      <Text x={200} y={254} size={11} tone="subtle">emails, uploads: great queue jobs</Text>
    </Diagram>
  );
}
