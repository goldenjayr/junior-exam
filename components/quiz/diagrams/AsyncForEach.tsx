import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const X0 = 58;
const dur = [120, 230, 170];

function Lane({ y, marker, label, tone }: { y: number; marker: number; label: string; tone: "bad" | "good" }) {
  return (
    <g>
      {dur.map((d, i) => (
        <g key={i}>
          <rect x={X0} y={y + i * 18} width={d} height={12} rx={6} className="fill-violet-500/30 stroke-violet-500" strokeWidth={1} />
          <Text x={X0 - 6} y={y + 10 + i * 18} size={11} tone="subtle" anchor="end">save {i + 1}</Text>
        </g>
      ))}
      <line x1={X0 + marker} y1={y - 8} x2={X0 + marker} y2={y + 54} className={tone === "bad" ? "stroke-red-500" : "stroke-emerald-600"} strokeWidth={2} strokeDasharray="4 3" />
      <Text x={X0} y={y + 76} size={12} weight={700} tone={tone} anchor="start">{label}</Text>
    </g>
  );
}

/** forEach ignores the promises its async callback returns, so "all saved" can't wait. */
export default function AsyncForEach({ className }: QuizDiagramProps) {
  return (
    <Diagram height={246} className={className}>
      <Text x={10} y={16} size={12} weight={700} anchor="start">items.forEach(async item =&gt; await save(item))</Text>
      <Lane y={30} marker={4} label="“all saved” prints here: too early" tone="bad" />
      <Text x={10} y={134} size={12} weight={700} anchor="start">await Promise.all(items.map(save))</Text>
      <Lane y={150} marker={230} label="“all saved” waits for the slowest" tone="good" />
    </Diagram>
  );
}
