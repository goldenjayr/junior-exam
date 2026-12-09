import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Box, Diagram, Text } from "./kit";

const members: [string, string, boolean][] = [["team 1", "alice", true], ["team 1", "bob", false], ["team 2", "bob", false]];
const notes: [string, string, boolean][] = [["note A", "team 1", true], ["note B", "team 2", false], ["note C", "team 1", true]];

/** Look up the caller's own teams first, then allow notes from those teams. */
export default function TeamPolicy({ className }: QuizDiagramProps) {
  return (
    <Diagram height={206} className={className}>
      <Text x={8} y={16} size={12} weight={700} anchor="start">team_members</Text>
      {members.map(([t, u, me], i) => (
        <Box key={i} x={8} y={26 + i * 34} w={150} h={28} tone={me ? "focus" : "muted"} dashed={!me} label={`${t} · ${u}`} size={11} />
      ))}
      <Text x={232} y={16} size={12} weight={700} anchor="start">notes</Text>
      {notes.map(([n, t, ok], i) => (
        <g key={i}>
          <Box x={232} y={26 + i * 34} w={100} h={28} tone={ok ? "good" : "muted"} dashed={!ok} label={`${n} · ${t}`} size={11} />
          <Text x={340} y={44 + i * 34} size={11} weight={700} tone={ok ? "good" : "subtle"} anchor="start">{ok ? "visible" : "hidden"}</Text>
        </g>
      ))}
      <Text x={8} y={142} size={12} weight={700} tone="focus" anchor="start">Alice is in team 1, so she sees team 1’s notes</Text>
      <Text x={8} y={162} size={11} tone="subtle" anchor="start">using ( team_id in ( select team_id from team_members</Text>
      <Text x={8} y={177} size={11} tone="subtle" anchor="start">  where user_id = (select auth.uid()) ) )</Text>
      <Text x={8} y={197} size={11} tone="bad" anchor="start">Leave out the user filter and any member of any team gets in.</Text>
    </Diagram>
  );
}
