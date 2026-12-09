import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const steps: [string, string, boolean][] = [
  ["Page loads", "stay quiet", false],
  ["User types", "stay quiet", false],
  ["Leaves field", "show it here", true],
  ["Submits", "show it here", true],
];

/** When to say "invalid": after the user has had a chance to act, beside the field. */
export default function ValidationTiming({ className }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      {steps.map(([label, sub, show], i) => (
        <Box key={label} x={8 + i * 98} y={14} w={88} h={50} tone={show ? "good" : "muted"} dashed={!show} label={label} sub={sub} size={12} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[96 + i * 98, 39]} to={[106 + i * 98, 39]} />
      ))}
      <path d="M10,72 v6 H192 v-6" fill="none" className="stroke-subtle" strokeWidth={1.5} />
      <Text x={101} y={94} size={12} tone="subtle">no error yet</Text>
      <path d="M206,72 v6 H390 v-6" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth={1.5} />
      <Text x={298} y={94} size={12} tone="good">error appears, like this:</Text>

      <rect x={10} y={106} width={380} height={72} rx={8} className="fill-card stroke-border" strokeWidth={1.5} />
      <Text x={22} y={126} size={12} weight={700} anchor="start">Email</Text>
      <rect x={22} y={134} width={130} height={28} rx={6} className="fill-background stroke-red-500" strokeWidth={1.5} />
      <Text x={32} y={152} size={12} anchor="start">ada@</Text>
      <Text x={164} y={152} size={12} tone="bad" anchor="start">Enter a full email</Text>
      <Text x={200} y={200} size={12} tone="subtle">Beside the field, and what they typed is kept</Text>
    </Diagram>
  );
}
