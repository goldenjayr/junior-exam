import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Three levels of scale; add each only when traffic asks. */
export default function ScalingLevels({ className }: QuizDiagramProps) {
  const servers = ["server A", "server B", "server C"];
  return (
    <Diagram height={308} className={className}>
      <Text x={8} y={14} size={12} weight={700} anchor="start">Level 1 · basic</Text>
      <Text x={60} y={42} size={11} tone="subtle">100 users</Text>
      <Box x={146} y={22} w={100} h={30} label="1 server" size={12} />
      <Box x={292} y={22} w={100} h={30} label="1 database" size={12} />
      <Arrow from={[246, 37]} to={[290, 37]} />

      <line x1={8} x2={392} y1={62} y2={62} className="stroke-border" strokeWidth={1} />
      <Text x={8} y={78} size={12} weight={700} anchor="start">Level 2 · more app servers</Text>
      <Box x={8} y={103} w={100} h={34} tone="focus" label="Load balancer" size={12} />
      {servers.map((s, i) => (
        <g key={s}>
          <Box x={160} y={86 + i * 24} w={80} h={20} label={s} size={11} />
          <Arrow from={[108, 120]} to={[158, 96 + i * 24]} />
          <Arrow from={[240, 96 + i * 24]} to={[290, 120]} />
        </g>
      ))}
      <Box x={292} y={103} w={100} h={34} label="1 database" size={12} />

      <line x1={8} x2={392} y1={164} y2={164} className="stroke-border" strokeWidth={1} />
      <Text x={8} y={180} size={12} weight={700} anchor="start">Level 3 · scale the data</Text>
      <Box x={8} y={188} w={84} h={36} tone="focus" label="Primary" sub="writes" size={12} subSize={11} />
      <Arrow from={[92, 206]} to={[118, 206]} tone="muted" />
      <Box x={120} y={188} w={84} h={36} label="Replicas" sub="reads only" size={12} subSize={11} />
      <Box x={236} y={188} w={74} h={36} tone="focus" label="Shard 1" sub="users A–M" size={12} subSize={11} />
      <Box x={318} y={188} w={74} h={36} tone="focus" label="Shard 2" sub="users N–Z" size={12} subSize={11} />
      <Text x={106} y={240} size={11} tone="subtle">copies share the reads</Text>
      <Text x={314} y={240} size={11} tone="subtle">data split across machines</Text>

      <Box x={8} y={252} w={64} h={26} dashed label="Cache" size={12} />
      <Box x={80} y={252} w={64} h={26} dashed label="Queue" size={12} />
      <Text x={154} y={262} size={11} tone="subtle" anchor="start">join at any level, when</Text>
      <Text x={154} y={277} size={11} tone="subtle" anchor="start">hot data or slow work appears</Text>
      <Text x={200} y={300} size={11} weight={700} tone="bad">Climb one level at a time: no level 3 for 100 users</Text>
    </Diagram>
  );
}
