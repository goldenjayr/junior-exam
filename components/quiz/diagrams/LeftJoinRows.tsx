import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Table({ x, y, w, title, rows }: { x: number; y: number; w: number; title: string; rows: string[] }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={22 + rows.length * 20} rx={6} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Text x={x + 8} y={y + 15} size={11} weight={700} tone="focus" anchor="start">{title}</Text>
      {rows.map((r, i) => (
        <Text key={r} x={x + 8} y={y + 36 + i * 20} size={11} anchor="start">{r}</Text>
      ))}
    </g>
  );
}

const rows: [string, string, string, boolean][] = [
  ["Ada", "10", "paid", false],
  ["Ada", "11", "refunded", true],
  ["Linus", "NULL", "NULL", true],
  ["Grace", "12", "paid", false],
];

/** LEFT JOIN keeps unmatched users as NULL rows, and a WHERE on the right table throws them away. */
export default function LeftJoinRows({ className }: QuizDiagramProps) {
  return (
    <Diagram height={290} className={className}>
      <Table x={10} y={10} w={118} title="users" rows={["1  Ada", "2  Linus", "3  Grace"]} />
      <Table x={144} y={10} w={246} title="orders: id · user · status" rows={["10 · Ada · paid", "11 · Ada · refunded", "12 · Grace · paid"]} />
      <Text x={10} y={108} size={12} weight={700} anchor="start">LEFT JOIN … WHERE o.status = &apos;paid&apos;</Text>
      {[["user", 18], ["order", 120], ["status", 200]].map(([h, x]) => (
        <Text key={h as string} x={x as number} y={132} size={11} tone="subtle" anchor="start">{h}</Text>
      ))}
      {rows.map(([u, o, s, drop], i) => (
        <g key={i}>
          <rect x={10} y={138 + i * 28} width={380} height={24} rx={6} className={drop ? "fill-red-500/10 stroke-red-500" : "fill-emerald-500/10 stroke-emerald-600"} strokeWidth={1.25} strokeDasharray={drop ? "4 3" : undefined} />
          <Text x={18} y={154 + i * 28} size={12} weight={600} anchor="start">{u}</Text>
          <Text x={120} y={154 + i * 28} size={12} weight={600} anchor="start">{o}</Text>
          <Text x={200} y={154 + i * 28} size={12} weight={600} anchor="start">{s}</Text>
          <Text x={382} y={154 + i * 28} size={11} weight={700} tone={drop ? "bad" : "good"} anchor="end">{drop ? "WHERE drops it" : "kept"}</Text>
        </g>
      ))}
      <Text x={200} y={268} size={12} tone="bad">NULL = &apos;paid&apos; is not true: Linus vanishes, like an INNER JOIN</Text>
      <Text x={200} y={284} size={12} tone="subtle">filter in ON to keep Linus: COUNT(o.id) = 0, COUNT(*) = 1</Text>
    </Diagram>
  );
}
