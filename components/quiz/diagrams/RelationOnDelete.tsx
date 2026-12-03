import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** The foreign key sits on the many side; onDelete decides what a delete does to the children. */
export default function RelationOnDelete({ className }: QuizDiagramProps) {
  return (
    <Diagram height={238} className={className}>
      <rect x={10} y={14} width={150} height={92} rx={9} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Text x={85} y={34} size={13} weight={700}>User</Text>
      <Text x={22} y={56} size={12} anchor="start">id</Text>
      <Text x={22} y={76} size={12} tone="subtle" anchor="start">posts  Post[]</Text>
      <Text x={22} y={94} size={11} tone="subtle" anchor="start">virtual: no column</Text>
      <rect x={236} y={14} width={154} height={92} rx={9} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Text x={313} y={34} size={13} weight={700}>Post</Text>
      <Text x={248} y={56} size={12} anchor="start">id</Text>
      <rect x={244} y={64} width={138} height={20} rx={4} className="fill-violet-500/15 stroke-violet-500" />
      <Text x={250} y={78} size={12} weight={700} anchor="start">authorId  (the FK)</Text>
      <Text x={248} y={98} size={11} tone="subtle" anchor="start">author  User</Text>
      <Arrow from={[236, 74]} to={[162, 56]} tone="focus" label="many → one" labelAt={[199, 52]} />
      <Text x={200} y={130} size={12} weight={700}>delete a user who still has posts:</Text>
      <Box x={10} y={142} w={122} h={64} tone="good" label="Restrict" sub="default: delete fails" size={12} subSize={11} />
      <Box x={140} y={142} w={122} h={64} tone="bad" dashed label="Cascade" sub="posts are deleted too" size={12} subSize={11} />
      <Box x={270} y={142} w={120} h={64} label="SetNull" sub="needs an optional FK" size={12} subSize={11} />
      <Text x={200} y={228} size={11} tone="subtle">Postgres doesn&apos;t index the FK column: add @@index([authorId])</Text>
    </Diagram>
  );
}
