import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Async work: enqueue, retry with backoff, dead-letter after N tries, idempotent side effects. */
export default function QueueRetry({ className }: QuizDiagramProps) {
  return (
    <Diagram height={228} className={className}>
      <Box x={8} y={82} w={74} h={52} label="API" sub="enqueues" />
      <Box x={106} y={82} w={80} h={52} label="Queue" sub="durable" />
      <Box x={208} y={82} w={88} h={52} label="Worker" sub="at-least-once" size={13} />
      <Box x={320} y={18} w={72} h={44} tone="good" label="Done" />
      <Box x={320} y={150} w={72} h={48} tone="bad" label="DLQ" sub="dead letters" />
      <Box x={196} y={170} w={112} h={48} tone="focus" label="Seen job ids" sub="UNIQUE key" />
      <Arrow from={[82, 108]} to={[104, 108]} />
      <Arrow from={[186, 108]} to={[206, 108]} />
      <Arrow from={[296, 96]} to={[318, 48]} tone="good" label="ok" labelAt={[296, 66]} />
      <Arrow from={[296, 122]} to={[318, 166]} tone="bad" label="N fails" labelAt={[354, 142]} />
      <Arrow from={[252, 80]} via={[196, 30]} to={[146, 80]} tone="muted" label="retry with backoff" labelAt={[198, 40]} />
      <Arrow from={[252, 136]} to={[252, 168]} tone="focus" />
      <Text x={8} y={166} size={12} tone="subtle" anchor="start">A retry can run the</Text>
      <Text x={8} y={182} size={12} tone="subtle" anchor="start">same job twice, so</Text>
      <Text x={8} y={198} size={12} tone="subtle" anchor="start">check it first: seen</Text>
      <Text x={8} y={214} size={12} tone="subtle" anchor="start">means skip.</Text>
    </Diagram>
  );
}
