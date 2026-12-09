import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** A pooler lends a few real connections to many short-lived clients, one transaction at a time. */
export default function PoolerModes({ className }: QuizDiagramProps) {
  return (
    <Diagram height={236} className={className}>
      <Text x={8} y={16} size={12} weight={700} anchor="start">Serverless functions</Text>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Box x={8} y={26 + i * 32} w={74} h={24} label={`fn ${i + 1}`} size={12} />
          <Arrow from={[82, 38 + i * 32]} to={[144, 96]} tone="good" />
        </g>
      ))}
      <Box x={144} y={56} w={108} h={80} tone="focus" label="Pooler" sub="transaction mode" size={13} subSize={11} />
      <Arrow from={[252, 80]} to={[310, 86]} tone="good" />
      <Arrow from={[252, 96]} to={[310, 96]} tone="good" />
      <Arrow from={[252, 112]} to={[310, 106]} tone="good" />
      <Box x={310} y={66} w={84} h={60} label="Postgres" sub="3 real links" size={12} subSize={11} />
      <Text x={200} y={196} size={11} tone="good">many short clients share a few real connections</Text>
      <Text x={200} y={214} size={11} tone="bad">each transaction may land on a different one, so</Text>
      <Text x={200} y={229} size={11} tone="bad">SET, session locks and LISTEN do not follow you</Text>
    </Diagram>
  );
}
