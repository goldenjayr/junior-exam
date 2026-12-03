import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const cols = [
  { x: 104, w: 92, label: "at build" },
  { x: 200, w: 100, label: "on the server" },
  { x: 304, w: 88, label: "in the browser" },
];
const rows: { name: string; note: string; cells: (string | null)[] }[] = [
  { name: "SSG", note: "static file", cells: ["built once", null, null] },
  { name: "ISR", note: "cached copy", cells: ["built once", "rebuilt when stale", null] },
  { name: "SSR", note: "fresh each time", cells: [null, "built per request", null] },
  { name: "CSR", note: "empty shell", cells: [null, null, "JS builds it"] },
];

/** Every rendering strategy is defined by when and where the HTML is produced. */
export default function RenderTimeline({ className }: QuizDiagramProps) {
  return (
    <Diagram height={242} className={className}>
      {cols.map((c) => (
        <Text key={c.label} x={c.x + c.w / 2} y={18} size={11} weight={700} tone="subtle">{c.label}</Text>
      ))}
      {rows.map((r, i) => (
        <g key={r.name}>
          <Text x={10} y={50 + i * 48} size={14} weight={700} anchor="start">{r.name}</Text>
          <Text x={10} y={66 + i * 48} size={11} tone="subtle" anchor="start">{r.note}</Text>
          {cols.map((c, j) => (
            <rect key={j} x={c.x} y={32 + i * 48} width={c.w} height={38} rx={7} className={r.cells[j] ? "fill-violet-500/20 stroke-violet-500" : "fill-none stroke-border"} strokeWidth={r.cells[j] ? 1.75 : 1} strokeDasharray={r.cells[j] ? undefined : "3 3"} />
          ))}
          {cols.map((c, j) =>
            r.cells[j] ? (
              <Text key={`t${j}`} x={c.x + c.w / 2} y={55 + i * 48} size={11} weight={700}>{r.cells[j]}</Text>
            ) : null
          )}
        </g>
      ))}
      <Text x={200} y={236} size={11} tone="subtle">speed, freshness and cost all follow from when the HTML is made</Text>
    </Diagram>
  );
}
