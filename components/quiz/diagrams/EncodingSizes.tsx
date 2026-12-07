import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

/** Same record, three encodings, bar length proportional to bytes. */
export default function EncodingSizes({ className }: QuizDiagramProps) {
  const rows = [
    { l: "JSON", b: 81, tone: "bad" as const, note: "readable" },
    { l: "Protobuf", b: 33, tone: "focus" as const, note: "compact" },
    { l: "Avro", b: 32, tone: "focus" as const, note: "compact" },
  ];
  const k = 2.6; // px per byte
  return (
    <Diagram height={196} className={className}>
      <Text x={200} y={16} size={12} weight={700}>The same record, three encodings</Text>
      {rows.map((r, i) => (
        <g key={r.l}>
          <Text x={8} y={50 + i * 40} size={12} weight={700} anchor="start">{r.l}</Text>
          <rect x={84} y={34 + i * 40} width={r.b * k} height={24} rx={5} className={r.tone === "bad" ? "fill-red-500/10 stroke-red-500" : "fill-violet-500/15 stroke-violet-500"} strokeWidth={1.5} />
          <Text x={84 + r.b * k + 8} y={50 + i * 40} size={12} weight={700} anchor="start">{r.b} bytes</Text>
        </g>
      ))}
      <Text x={200} y={160} size={12} weight={700}>Readable vs compact</Text>
      <Text x={200} y={178} size={11} tone="subtle">JSON: humans read it; big numbers lose precision in JavaScript</Text>
      <Text x={200} y={192} size={11} tone="subtle">Binary formats: smaller, with schemas for versions</Text>
    </Diagram>
  );
}
