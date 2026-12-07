import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Staged rollout with a monitor gate and rollback, versus everyone at once. */
export default function GradualRollout({ className }: QuizDiagramProps) {
  const steps = ["Staging", "5%", "20%", "50%", "100%"];
  return (
    <Diagram height={238} className={className}>
      <Text x={200} y={16} size={12} weight={700}>Safe: widen only while the numbers look healthy</Text>
      {steps.map((s, i) => (
        <g key={s}>
          <Box x={6 + i * 80} y={30} w={64} h={36} tone={i === 4 ? "good" : i === 0 ? "muted" : "focus"} label={s} />
          <Box x={12 + i * 80} y={78} w={52} h={22} tone="muted" size={11} label="monitor" />
          <Arrow from={[38 + i * 80, 66]} to={[38 + i * 80, 77]} tone="muted" />
          {i < 4 && <Arrow from={[70 + i * 80, 48]} to={[85 + i * 80, 48]} />}
        </g>
      ))}
      <Arrow from={[200, 104]} via={[200, 134]} to={[40, 104]} tone="bad" label="errors rise? one-click rollback" labelAt={[200, 138]} />
      <line x1={10} x2={390} y1={158} y2={158} className="stroke-border" strokeWidth={1} />
      <Text x={200} y={178} size={12} weight={700} tone="bad">Risky: everyone at once</Text>
      <Box x={6} y={188} w={64} h={36} tone="bad" label="Deploy" />
      <Arrow from={[70, 206]} to={[120, 206]} tone="bad" />
      <Box x={122} y={188} w={100} h={36} tone="bad" label="100% users" />
      <Text x={306} y={202} size={11} tone="bad">bad update hits all</Text>
      <Text x={306} y={218} size={11} tone="bad">machines together</Text>
    </Diagram>
  );
}
