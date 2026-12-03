import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const steps: [string, string, "good" | "bad" | "muted"][] = [
  ["BEGIN", "ok", "good"],
  ["INSERT …", "rolled back later", "muted"],
  ["UPDATE …", "ERROR", "bad"],
  ["SELECT …", "rejected: aborted", "muted"],
  ["COMMIT", "becomes a ROLLBACK", "bad"],
];

/** After one error, a PostgreSQL transaction is dead until it ends. */
export default function TxnAbort({ className }: QuizDiagramProps) {
  return (
    <Diagram height={198} className={className}>
      {steps.map(([a, b, t], i) => (
        <g key={a}>
          <rect x={10} y={12 + i * 34} width={236} height={28} rx={7} className={t === "good" ? "fill-emerald-500/10 stroke-emerald-600" : t === "bad" ? "fill-red-500/10 stroke-red-500" : "fill-card-muted stroke-border-strong"} strokeWidth={1.5} strokeDasharray={t === "muted" ? "4 3" : undefined} />
          <Text x={20} y={31 + i * 34} size={12} weight={700} anchor="start">{a}</Text>
          <Text x={236} y={31 + i * 34} size={11} weight={600} tone={t === "good" ? "good" : t === "bad" ? "bad" : "subtle"} anchor="end">{b}</Text>
        </g>
      ))}
      <Text x={262} y={36} size={12} weight={700} tone="bad" anchor="start">COMMIT rolls back</Text>
      <Text x={262} y={52} size={12} weight={700} tone="bad" anchor="start">the whole transaction,</Text>
      <Text x={262} y={68} size={12} weight={700} tone="bad" anchor="start">INSERT included</Text>
      <Text x={262} y={110} size={11} tone="subtle" anchor="start">to recover from one</Text>
      <Text x={262} y={126} size={11} tone="subtle" anchor="start">statement, wrap it in</Text>
      <Text x={262} y={142} size={11} weight={700} tone="focus" anchor="start">a SAVEPOINT</Text>
    </Diagram>
  );
}
