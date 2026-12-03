import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

type Row = { key: string; checked: boolean; label: string; hot?: boolean };

function List({ x, rows }: { x: number; rows: Row[] }) {
  return (
    <g>
      {rows.map((r, i) => (
        <g key={i}>
          <rect x={x} y={44 + i * 30} width={90} height={26} rx={6} className={r.hot ? "fill-violet-500/15 stroke-violet-500" : "fill-card stroke-border-strong"} strokeWidth={1.5} />
          <circle cx={x + 11} cy={57 + i * 30} r={8} className="fill-border-strong" />
          <Text x={x + 11} y={61 + i * 30} size={11} weight={700}>{r.key}</Text>
          <Text x={x + 24} y={61 + i * 30} size={11} weight={600} anchor="start">{r.checked ? "☑" : "☐"} {r.label}</Text>
        </g>
      ))}
    </g>
  );
}

/** Rows are matched by key: an index key keeps the old DOM row, so the tick stays put. */
export default function KeyReconcile({ className }: QuizDiagramProps) {
  return (
    <Diagram height={186} className={className}>
      <Text x={98} y={18} size={12} weight={700} tone="bad">key = index</Text>
      <Text x={305} y={18} size={12} weight={700} tone="good">key = todo.id</Text>
      <Text x={53} y={36} size={11} tone="subtle">before</Text>
      <Text x={149} y={36} size={11} tone="subtle">after adding a todo</Text>
      <Text x={257} y={36} size={11} tone="subtle">before</Text>
      <Text x={353} y={36} size={11} tone="subtle">after</Text>
      <List x={8} rows={[{ key: "0", checked: true, label: "Buy milk" }]} />
      <List x={104} rows={[{ key: "0", checked: true, label: "New todo", hot: true }, { key: "1", checked: false, label: "Buy milk" }]} />
      <List x={212} rows={[{ key: "a", checked: true, label: "Buy milk" }]} />
      <List x={308} rows={[{ key: "b", checked: false, label: "New todo" }, { key: "a", checked: true, label: "Buy milk" }]} />
      <Text x={98} y={130} size={12} tone="bad">key 0 still exists, so React</Text>
      <Text x={98} y={146} size={12} tone="bad">reuses that row: tick stays on top</Text>
      <Text x={305} y={130} size={12} tone="good">key a moves with its row,</Text>
      <Text x={305} y={146} size={12} tone="good">so the tick follows Buy milk</Text>
    </Diagram>
  );
}
