import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const rows: [string, string, "good" | "bad"][] = [
  ["obj.get()", "obj", "good"],
  ["const g = obj.get;  g()", "undefined (strict mode)", "bad"],
  ["list.forEach(function () { … })", "undefined: its own this", "bad"],
  ["list.forEach(() => { … })", "the enclosing method's this", "good"],
];

/** `this` is decided by how a function is called, except in arrow functions. */
export default function ThisBinding({ className }: QuizDiagramProps) {
  return (
    <Diagram height={226} className={className}>
      <Text x={14} y={16} size={11} weight={700} tone="subtle" anchor="start">how it is called</Text>
      <Text x={236} y={16} size={11} weight={700} tone="subtle" anchor="start">this is</Text>
      {rows.map(([call, val, tone], i) => (
        <g key={call}>
          <rect x={10} y={24 + i * 44} width={380} height={38} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
          <Text x={20} y={47 + i * 44} size={11} weight={600} anchor="start">{call}</Text>
          <Text x={236} y={47 + i * 44} size={11} weight={700} tone={tone} anchor="start">{val}</Text>
        </g>
      ))}
      <Text x={200} y={206} size={11} tone="subtle">arrow functions never get their own this</Text>
      <Text x={200} y={222} size={11} tone="subtle">class bodies and modules are strict: no fallback to a global</Text>
    </Diagram>
  );
}
