import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Three levels of scale; add each only when traffic asks. */
export default function ScalingLevels({ className }: QuizDiagramProps) {
  return (
    <Diagram height={282} className={className}>
      <Text x={8} y={16} size={12} weight={700} anchor="start">Level 1 · basic</Text>
      <Box x={150} y={22} w={100} h={32} label="1 server" size={12} />
      <Box x={290} y={22} w={100} h={32} label="1 database" size={12} />
      <Arrow from={[250, 38]} to={[288, 38]} />
      <Text x={80} y={44} size={11} tone="subtle">100 users</Text>

      <line x1={8} x2={392} y1={68} y2={68} className="stroke-border" strokeWidth={1} />
      <Text x={8} y={86} size={12} weight={700} anchor="start">Level 2 · more servers</Text>
      <Box x={8} y={94} w={90} h={34} tone="focus" label="Load balancer" size={11} />
      <Box x={140} y={92} w={74} h={22} size={11} label="server A" />
      <Box x={140} y={118} w={74} h={22} size={11} label="server B" />
      <Box x={224} y={92} w={74} h={22} size={11} label="server C" />
      <Box x={316} y={104} w={76} h={30} label="Database" size={12} />
      <Arrow from={[98, 111]} to={[138, 103]} />
      <Arrow from={[298, 110]} to={[314, 116]} />

      <line x1={8} x2={392} y1={152} y2={152} className="stroke-border" strokeWidth={1} />
      <Text x={8} y={170} size={12} weight={700} anchor="start">Level 3 · scale the data</Text>
      <Box x={8} y={180} w={74} h={30} dashed label="Cache" size={12} />
      <Box x={8} y={218} w={74} h={30} dashed label="Queue" size={12} />
      <Box x={110} y={180} w={86} h={30} tone="focus" label="Primary" sub="writes" size={12} subSize={11} />
      <Box x={110} y={218} w={86} h={30} label="Replicas" sub="reads only" size={12} subSize={11} />
      <Arrow from={[153, 210]} to={[153, 217]} tone="muted" />
      <Box x={236} y={180} w={72} h={30} tone="focus" label="Shard 1" sub="users A–M" size={12} subSize={11} />
      <Box x={320} y={180} w={72} h={30} tone="focus" label="Shard 2" sub="users N–Z" size={12} subSize={11} />
      <Text x={314} y={232} size={11} tone="subtle">data too big for one machine</Text>
      <Text x={200} y={274} size={11} weight={700} tone="bad">Do not jump to level 3 for 100 users</Text>
    </Diagram>
  );
}
