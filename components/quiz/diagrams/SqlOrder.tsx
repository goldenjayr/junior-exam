import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** The logical order a SELECT is evaluated in, which explains where aliases and aggregates work. */
export default function SqlOrder({ className }: QuizDiagramProps) {
  const r1: [string, string][] = [["FROM", "gather rows"], ["WHERE", "filter rows"], ["GROUP BY", "make groups"], ["HAVING", "filter groups"]];
  const r2: [string, string][] = [["SELECT", "pick columns"], ["ORDER BY", "sort"], ["LIMIT", "cut the rest"]];
  return (
    <Diagram height={214} className={className}>
      {r1.map(([a, b], i) => (
        <Box key={a} x={8 + i * 98} y={22} w={88} h={46} tone={a === "WHERE" || a === "HAVING" ? "focus" : "base"} label={a} sub={b} size={12} subSize={11} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[96 + i * 98, 45]} to={[106 + i * 98, 45]} />
      ))}
      <Arrow from={[342, 70]} via={[200, 96]} to={[60, 118]} tone="muted" />
      {r2.map(([a, b], i) => (
        <Box key={a} x={8 + i * 98} y={120} w={88} h={46} tone={a === "SELECT" ? "focus" : "base"} label={a} sub={b} size={12} subSize={11} />
      ))}
      {[0, 1].map((i) => (
        <Arrow key={i} from={[96 + i * 98, 143]} to={[106 + i * 98, 143]} />
      ))}
      <Text x={305} y={134} size={11} tone="bad" anchor="start">WHERE can&apos;t see</Text>
      <Text x={305} y={148} size={11} tone="bad" anchor="start">a SELECT alias</Text>
      <Text x={305} y={164} size={11} tone="good" anchor="start">ORDER BY can</Text>
      <Text x={200} y={196} size={12} tone="subtle">aggregates belong in HAVING; plain row filters in WHERE</Text>
    </Diagram>
  );
}
