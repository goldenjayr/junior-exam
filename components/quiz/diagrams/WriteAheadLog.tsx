import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Log the intent first; after a crash, replay the log. */
export default function WriteAheadLog({ className }: QuizDiagramProps) {
  return (
    <Diagram height={232} className={className}>
      <Text x={200} y={16} size={12} weight={700}>Normal write</Text>
      <Box x={6} y={26} w={120} h={42} tone="focus" size={12} label="1 Log first" sub="write down intent" subSize={11} />
      <Box x={140} y={26} w={120} h={42} size={12} label="2 Change data" sub="update the page" subSize={11} />
      <Box x={274} y={26} w={120} h={42} tone="good" size={12} label="Done" sub="tell the user: saved" subSize={11} />
      <Arrow from={[126, 47]} to={[138, 47]} />
      <Arrow from={[260, 47]} to={[272, 47]} />

      <line x1={10} x2={390} y1={90} y2={90} className="stroke-border" strokeWidth={1} />
      <Text x={200} y={108} size={12} weight={700} tone="bad">Crash halfway</Text>
      <Box x={6} y={118} w={120} h={42} tone="focus" size={12} label="Log has it" sub="intent is on disk" subSize={11} />
      <Box x={140} y={118} w={120} h={42} tone="bad" size={12} label="Data half done" sub="page is broken" subSize={11} />
      <Arrow from={[126, 139]} to={[138, 139]} tone="muted" />
      <polygon points="292,124 278,144 287,144 280,160 300,136 290,136 298,124" className="fill-red-500/30 stroke-red-500" strokeWidth={1} />
      <Text x={308} y={144} size={12} weight={700} tone="bad" anchor="start">server dies</Text>

      <Text x={200} y={186} size={12} weight={700} tone="good">3 Restart: replay the log</Text>
      <Box x={30} y={196} w={340} h={30} tone="good" size={12} label="redo the logged change, then carry on" />
    </Diagram>
  );
}
