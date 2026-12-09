import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

type Row = [string, string, boolean];

function Panel({ x, title, sub, rows }: { x: number; title: string; sub: string; rows: Row[] }) {
  return (
    <g>
      <Text x={x + 90} y={16} size={12} weight={700} tone="focus">{title}</Text>
      <Text x={x + 90} y={31} size={11} tone="subtle">{sub}</Text>
      {rows.map(([a, b, ok], i) => (
        <g key={i}>
          <rect x={x} y={42 + i * 46} width={180} height={38} rx={7} className={ok ? "fill-emerald-500/10 stroke-emerald-600" : "fill-red-500/10 stroke-red-500"} strokeWidth={1.5} strokeDasharray={ok ? undefined : "4 3"} />
          <Text x={x + 10} y={56 + i * 46} size={11} tone="subtle" anchor="start">{a}</Text>
          <Text x={x + 10} y={72 + i * 46} size={12} weight={600} anchor="start">{b}</Text>
          <Text x={x + 172} y={67 + i * 46} size={11} weight={700} tone={ok ? "good" : "bad"} anchor="end">{ok ? "allowed" : "✗ blocked"}</Text>
        </g>
      ))}
    </g>
  );
}

/** USING judges the rows already there; WITH CHECK judges the values being written. Caller is Alice. */
export default function UsingWithCheck({ className }: QuizDiagramProps) {
  return (
    <Diagram height={206} className={className}>
      <Panel
        x={10}
        title="USING"
        sub="rows that already exist"
        rows={[["note 1", "user_id = alice", true], ["note 2", "user_id = bob", false], ["note 3", "user_id = alice", true]]}
      />
      <Panel
        x={210}
        title="WITH CHECK"
        sub="the row being saved"
        rows={[["INSERT", "user_id = alice", true], ["INSERT", "user_id = bob", false], ["UPDATE to", "user_id = bob", false]]}
      />
      <Text x={200} y={196} size={11} tone="subtle">The caller is Alice. Both tests must pass.</Text>
    </Diagram>
  );
}
