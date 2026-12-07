import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** One self-contained document (copies go stale) versus tables joined by id. */
export default function DocVsRelational({ className }: QuizDiagramProps) {
  return (
    <Diagram height={250} className={className}>
      <Text x={95} y={16} size={12} weight={700}>Document (NoSQL)</Text>
      <rect x={8} y={26} width={174} height={134} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Text x={20} y={46} size={11} anchor="start">{"{ name: \"Anna\","}</Text>
      <Text x={20} y={62} size={11} anchor="start">{"  city: \"Lisbon\","}</Text>
      <Text x={20} y={78} size={11} anchor="start">{"  friends: ["}</Text>
      <rect x={28} y={86} width={142} height={40} rx={5} className="fill-red-500/10 stroke-red-500" strokeDasharray="4 3" strokeWidth={1.2} />
      <Text x={36} y={102} size={11} anchor="start" tone="bad">{"\"Bob\", \"Cleo\", ... x100"}</Text>
      <Text x={36} y={118} size={11} anchor="start" tone="bad">copied names</Text>
      <Text x={20} y={146} size={11} anchor="start">{"] }"}</Text>
      <Text x={95} y={180} size={11} tone="good">one read = all of Anna</Text>
      <Text x={95} y={198} size={11} tone="bad">Bob renames? fix every copy</Text>

      <Text x={298} y={16} size={12} weight={700}>Relational (SQL)</Text>
      <Box x={206} y={26} w={90} h={86} />
      <Text x={251} y={42} size={12} weight={700}>people</Text>
      <Text x={216} y={62} size={11} anchor="start">1 Anna</Text>
      <Text x={216} y={78} size={11} anchor="start">2 Bob</Text>
      <Text x={216} y={94} size={11} anchor="start">3 Cleo</Text>
      <Box x={310} y={26} w={86} h={86} tone="focus" />
      <Text x={353} y={42} size={11} weight={700}>friendships</Text>
      <Text x={322} y={64} size={11} anchor="start">1 → 2</Text>
      <Text x={322} y={80} size={11} anchor="start">1 → 3</Text>
      <Arrow from={[312, 100]} via={[300, 134]} to={[260, 114]} tone="focus" label="JOIN by id" labelAt={[322, 138]} />
      <Text x={298} y={180} size={11} tone="good">each person stored once</Text>
      <Text x={298} y={198} size={11} tone="good">rename Bob once, done</Text>

      <Text x={200} y={232} size={12} weight={700}>Rule of thumb: count the joins</Text>
    </Diagram>
  );
}
