import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const results: [string, string][] = [
  ['Pick<User, "id" | "email">', "{ id; email }"],
  ['Omit<User, "name">', "{ id; email; age? }"],
  ["Partial<User>", "every field becomes optional"],
  ["Required<User>", "every field becomes required"],
  ["Readonly<User>", "fields can't be reassigned"],
];

/** One User type, four derived shapes. */
export default function UtilityTypes({ className }: QuizDiagramProps) {
  return (
    <Diagram height={286} className={className}>
      <rect x={10} y={70} width={128} height={110} rx={10} className="fill-violet-500/10 stroke-violet-500" strokeWidth={1.75} />
      <Text x={74} y={90} size={13} weight={700}>User</Text>
      {["id: number", "name: string", "email: string", "age?: number"].map((f, i) => (
        <Text key={f} x={22} y={112 + i * 18} size={12} tone="subtle" anchor="start">{f}</Text>
      ))}
      {results.map(([a, b], i) => (
        <g key={a}>
          <Box x={168} y={14 + i * 54} w={222} h={46} label={a} sub={b} size={12} />
          <Arrow from={[138, 125]} to={[166, 37 + i * 54]} tone="muted" />
        </g>
      ))}
      <Text x={74} y={200} size={11} tone="subtle">Pick keeps listed keys,</Text>
      <Text x={74} y={216} size={11} tone="subtle">Omit keeps all the others</Text>
    </Diagram>
  );
}
