import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const rows = ["alice's note", "bob's note", "carol's note"];

/** Without RLS the key alone opens every row; with RLS the policy filters to the caller's rows. */
export default function RlsGate({ className }: QuizDiagramProps) {
  return (
    <Diagram height={236} className={className}>
      <Text x={10} y={16} size={12} weight={700} tone="bad" anchor="start">RLS off: the key opens every row</Text>
      <Box x={8} y={34} w={66} h={52} label="Browser" sub="anon key" size={12} />
      <Arrow from={[74, 60]} to={[92, 60]} />
      <Box x={92} y={44} w={50} h={32} label="API" size={12} />
      <Arrow from={[142, 60]} to={[250, 60]} tone="bad" />
      {rows.map((r, i) => (
        <g key={r}>
          <Box x={250} y={30 + i * 26} w={142} h={22} tone="bad" label={r} size={11} />
        </g>
      ))}
      <Text x={10} y={108} size={11} tone="bad" anchor="start">anyone can read, edit or delete all three</Text>

      <Text x={10} y={140} size={12} weight={700} tone="good" anchor="start">RLS on, with a policy: the database filters</Text>
      <Box x={8} y={158} w={66} h={52} label="Browser" sub="as Alice" size={12} subSize={11} />
      <Arrow from={[74, 184]} to={[92, 184]} />
      <Box x={92} y={168} w={50} h={32} label="API" size={12} />
      <Arrow from={[142, 184]} to={[160, 184]} />
      <Box x={160} y={158} w={74} h={52} tone="focus" label="policy" sub="user_id = me" size={12} subSize={10} />
      <Arrow from={[234, 184]} to={[250, 168]} tone="good" />
      <Box x={250} y={154} w={142} h={22} tone="good" label="alice's note" size={11} />
      <Box x={250} y={180} w={142} h={22} tone="muted" dashed label="bob's note" size={11} />
      <Box x={250} y={206} w={142} h={22} tone="muted" dashed label="carol's note" size={11} />
      <Text x={10} y={228} size={11} tone="good" anchor="start">Alice gets only her own row</Text>
    </Diagram>
  );
}
