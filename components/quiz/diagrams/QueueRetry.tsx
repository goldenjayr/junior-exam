import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Async work: enqueue, retry with backoff, dead-letter after N tries, idempotent side effects. */
export default function QueueRetry({ className }: QuizDiagramProps) {
  return (
    <Diagram height={224} className={className}>
      <Box x={8} y={82} w={74} h={52} label="API" sub="enqueues" />
      <Box x={106} y={82} w={80} h={52} label="Queue" sub="durable" />
      <Box x={208} y={82} w={88} h={52} label="Worker" sub="at-least-once" size={13} />
      <Box x={322} y={18} w={70} h={44} tone="good" label="Done" />
      <Box x={322} y={150} w={70} h={48} tone="bad" label="DLQ" sub="N tries" />
      <Box x={212} y={168} w={80} h={48} tone="focus" label="Keys" sub="UNIQUE" />
      <Arrow from={[82, 108]} to={[104, 108]} />
      <Arrow from={[186, 108]} to={[206, 108]} />
      <Arrow from={[296, 96]} to={[320, 48]} tone="good" label="ok" labelAt={[296, 66]} />
      <Arrow from={[296, 122]} to={[320, 166]} tone="bad" label="gave up" labelAt={[357, 142]} />
      <Arrow from={[252, 80]} via={[196, 30]} to={[146, 80]} tone="muted" label="retry with backoff" labelAt={[198, 40]} />
      <Arrow from={[252, 136]} to={[252, 166]} tone="focus" label="dedupe by key" labelAt={[204, 156]} />
      <Text x={60} y={200} size={12} tone="subtle">retries can</Text>
      <Text x={60} y={216} size={12} tone="subtle">repeat work</Text>
    </Diagram>
  );
}
