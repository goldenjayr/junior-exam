import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

/** Average price: a row store reads every field; a column store reads one column. */
export default function RowVsColumn({ className }: QuizDiagramProps) {
  const cols = ["id", "name", "price", "city"];
  return (
    <Diagram height={250} className={className}>
      <Text x={200} y={14} size={12} weight={700}>Question: average price</Text>
      <Text x={98} y={40} size={12} weight={700} tone="bad">Row store</Text>
      {[0, 1, 2].map((r) =>
        cols.map((c, i) => (
          <rect key={r + c} x={14 + i * 44} y={50 + r * 26} width={42} height={22} rx={3} className="fill-red-500/10 stroke-red-500" strokeWidth={1} />
        ))
      )}
      <Text x={98} y={142} size={11} tone="bad">reads every field of every row</Text>
      <Text x={98} y={158} size={11} tone="bad">12 cells read, 3 needed</Text>

      <Text x={298} y={40} size={12} weight={700} tone="good">Column store</Text>
      {cols.map((c, i) => (
        <g key={c}>
          <Text x={223 + i * 44} y={48} size={11} weight={700} tone={c === "price" ? "focus" : "subtle"}>{c}</Text>
          {[0, 1, 2].map((r) => (
            <rect key={r} x={202 + i * 44} y={54 + r * 26} width={42} height={22} rx={3} className={c === "price" ? "fill-emerald-500/15 stroke-emerald-600" : "fill-card-muted stroke-border"} strokeWidth={c === "price" ? 2 : 1} />
          ))}
        </g>
      ))}
      <Text x={298} y={142} size={11} tone="good">reads only the price column</Text>
      <Text x={298} y={158} size={11} tone="good">3 cells read, 3 needed</Text>

      <line x1={200} x2={200} y1={34} y2={168} className="stroke-border" strokeWidth={1} />
      <Text x={200} y={196} size={12} weight={700}>ClickHouse: columns stored together,</Text>
      <Text x={200} y={214} size={12} weight={700}>great for analytics over many rows</Text>
      <Text x={200} y={238} size={11} tone="subtle">row stores win when you fetch one whole record</Text>
    </Diagram>
  );
}
