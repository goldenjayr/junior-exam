import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Lane({ y, label, parts }: { y: number; label: string; parts: [number, number, "good" | "bad", string][] }) {
  return (
    <g>
      <Text x={10} y={y - 6} size={12} weight={700} anchor="start">{label}</Text>
      {parts.map(([x, w, t, txt]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={26} rx={6} className={t === "good" ? "fill-emerald-500/15 stroke-emerald-600" : "fill-red-500/10 stroke-red-500"} strokeWidth={1.5} strokeDasharray={t === "bad" ? "4 3" : undefined} />
          <Text x={x + w / 2} y={y + 17} size={11} weight={700} tone={t}>{txt}</Text>
        </g>
      ))}
    </g>
  );
}

/** During a slow warm-up: readiness should fail (no traffic), liveness should keep passing (no restart). */
export default function Probes({ className }: QuizDiagramProps) {
  return (
    <Diagram height={210} className={className}>
      <rect x={10} y={10} width={380} height={22} rx={6} className="fill-card-muted stroke-border-strong" strokeWidth={1.25} />
      <rect x={10} y={10} width={230} height={22} rx={6} className="fill-violet-500/15" />
      <Text x={125} y={25} size={11} weight={700}>process is up, warming cache (40 s)</Text>
      <Text x={315} y={25} size={11} weight={700}>serving</Text>
      <Lane y={64} label="liveness: is it stuck?" parts={[[10, 380, "good", "passes: no restart"]]} />
      <Lane y={116} label="readiness: can it take traffic?" parts={[[10, 230, "bad", "fails: out of the Service"], [244, 146, "good", "passes"]]} />
      <Text x={200} y={174} size={12} tone="subtle">a failing liveness probe restarts the container,</Text>
      <Text x={200} y={192} size={12} tone="bad">which could loop forever on a slow warm-up</Text>
    </Diagram>
  );
}
