import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Row({ y, widths, label, tone }: { y: number; widths: number[]; label: string; tone: "bad" | "good" }) {
  return (
    <g>
      {widths.map((w, i) => {
        const x = 10 + widths.slice(0, i).reduce((a, v) => a + v + 6, 0);
        return (
          <g key={i}>
            <rect x={x} y={y} width={w} height={44} rx={6} className={i === 1 ? "fill-violet-500/15 stroke-violet-500" : "fill-card stroke-border-strong"} strokeWidth={1.5} />
            <Text x={x + w / 2} y={y + 26} size={12} weight={600} tone={i === 1 ? "focus" : "subtle"}>
              {i === 1 ? (w > 150 ? "https://long-unbreakable-url" : "https://long-unb…") : "text"}
            </Text>
          </g>
        );
      })}
      <Text x={200} y={y + 66} size={12} tone={tone}>{label}</Text>
    </g>
  );
}

/** Three equal tracks, one cell holding a long URL. */
export default function GridTracks({ className }: QuizDiagramProps) {
  return (
    <Diagram height={198} className={className}>
      <Text x={10} y={16} size={12} weight={700} anchor="start">repeat(3, 1fr)</Text>
      <Row y={24} widths={[66, 240, 66]} tone="bad" label="min size is auto: the long cell stretches its column" />
      <Text x={10} y={112} size={12} weight={700} anchor="start">repeat(3, minmax(0, 1fr))</Text>
      <Row y={120} widths={[122, 122, 122]} tone="good" label="tracks may shrink to zero: all three stay equal" />
    </Diagram>
  );
}
