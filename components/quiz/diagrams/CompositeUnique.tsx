import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const rows: [string, string][] = [["workspace 1", "hello-world"], ["workspace 2", "hello-world"], ["workspace 1", "hello-world"]];

function Panel({ x, title, tone, verdicts }: { x: number; title: string; tone: "good" | "bad"; verdicts: [string, boolean][] }) {
  return (
    <g>
      <Text x={x + 90} y={16} size={12} weight={700} tone={tone}>{title}</Text>
      {rows.map(([w, s], i) => (
        <g key={i}>
          <rect x={x} y={28 + i * 46} width={180} height={38} rx={7} className={verdicts[i][1] ? "fill-emerald-500/10 stroke-emerald-600" : "fill-red-500/10 stroke-red-500"} strokeWidth={1.5} strokeDasharray={verdicts[i][1] ? undefined : "4 3"} />
          <Text x={x + 10} y={39 + i * 46} size={11} tone="subtle" anchor="start">{w}</Text>
          <Text x={x + 10} y={57 + i * 46} size={12} weight={600} anchor="start">{s}</Text>
          <Text x={x + 172} y={52 + i * 46} size={11} weight={700} tone={verdicts[i][1] ? "good" : "bad"} anchor="end">{verdicts[i][0]}</Text>
        </g>
      ))}
    </g>
  );
}

/** Unique per workspace needs a composite key; a plain @unique on slug is global. */
export default function CompositeUnique({ className }: QuizDiagramProps) {
  return (
    <Diagram height={190} className={className}>
      <Panel x={10} title="@@unique([workspaceId, slug])" tone="good" verdicts={[["ok", true], ["ok", true], ["✗ rejected", false]]} />
      <Panel x={210} title="@unique on slug alone" tone="bad" verdicts={[["ok", true], ["✗ rejected", false], ["✗ rejected", false]]} />
      <Text x={10} y={174} size={11} tone="good" anchor="start">same slug is fine elsewhere</Text>
      <Text x={210} y={174} size={11} tone="bad" anchor="start">workspace 2 is wrongly refused</Text>
    </Diagram>
  );
}
