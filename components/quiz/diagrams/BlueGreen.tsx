import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Blue-green: both versions stay running; release and rollback are a traffic switch. Both share one database. */
export default function BlueGreen({ className }: QuizDiagramProps) {
  return (
    <Diagram height={212} className={className}>
      <Box x={8} y={62} w={96} h={60} tone="focus" label="Load balancer" sub="the switch" size={12} />

      <Box x={176} y={14} w={140} h={50} tone="good" label="Green · v2" sub="live: all traffic" />
      <Box x={176} y={120} w={140} h={50} tone="muted" label="Blue · v1" sub="idle, still running" />

      <Arrow from={[104, 80]} to={[174, 42]} width={3.5} tone="good" label="100%" labelAt={[128, 50]} />
      <Arrow from={[104, 104]} to={[174, 142]} dashed tone="muted" label="rollback" labelAt={[124, 146]} />

      <Box x={340} y={64} w={52} h={56} label="DB" sub="shared" />
      <line x1={316} y1={39} x2={340} y2={80} className="stroke-subtle" strokeWidth={1.5} />
      <line x1={316} y1={145} x2={340} y2={104} className="stroke-subtle" strokeWidth={1.5} />

      <Text x={200} y={192} size={12} tone="subtle">Rollback = point the switch back at blue.</Text>
      <Text x={200} y={208} size={12} tone="subtle">The shared database is not switched back.</Text>
    </Diagram>
  );
}
