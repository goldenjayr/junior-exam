import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const x = (s: number) => 24 + s * 44; // 0–8 s across the width
const spikes = [1, 2, 4];
// ponytail: fixed "random" offsets so the picture is stable between renders
const spread = [0.2, 0.5, 0.7, 0.9, 1.1, 1.4, 1.6, 1.9, 2.3, 2.6, 2.9, 3.3, 3.7, 4.2, 4.8, 5.3, 5.9, 6.6];

/** Synchronized exponential backoff makes retry spikes; full jitter spreads the same retries out. */
export default function RetryJitter({ className }: QuizDiagramProps) {
  return (
    <Diagram height={232} className={className}>
      <Text x={10} y={16} size={12} weight={700} tone="bad" anchor="start">backoff, no jitter: everyone retries together</Text>
      <line x1={x(0)} y1={42} x2={392} y2={42} className="stroke-subtle" strokeDasharray="4 4" strokeWidth={1} />
      <Text x={392} y={36} size={11} tone="subtle" anchor="end">capacity</Text>
      {spikes.map((s) => (
        <g key={s}>
          <rect x={x(s) - 6} y={30} width={12} height={46} rx={2} className="fill-red-500" />
          <Text x={x(s)} y={92} size={11} tone="subtle">{s}s</Text>
        </g>
      ))}
      <line x1={x(0)} y1={76} x2={392} y2={76} className="stroke-border-strong" strokeWidth={1.5} />

      <Text x={10} y={124} size={12} weight={700} tone="good" anchor="start">backoff + full jitter: same retries, spread out</Text>
      <line x1={x(0)} y1={150} x2={392} y2={150} className="stroke-subtle" strokeDasharray="4 4" strokeWidth={1} />
      <Text x={392} y={144} size={11} tone="subtle" anchor="end">capacity</Text>
      {spread.map((s, i) => (
        <rect key={s} x={x(s) - 4} y={184 - (8 + (i % 3) * 4)} width={8} height={8 + (i % 3) * 4} rx={2} className="fill-emerald-600 dark:fill-emerald-400" />
      ))}
      <line x1={x(0)} y1={184} x2={392} y2={184} className="stroke-border-strong" strokeWidth={1.5} />
      {spikes.map((s) => (
        <Text key={s} x={x(s)} y={200} size={11} tone="subtle">{s}s</Text>
      ))}
      <Text x={392} y={200} size={11} tone="subtle" anchor="end">time →</Text>
      <Text x={200} y={224} size={11} tone="subtle">wait = random(0, base × 2^attempt), capped</Text>
    </Diagram>
  );
}
