import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Business row and event row commit together; a relay publishes and marks sent (at-least-once). */
export default function Outbox({ className }: QuizDiagramProps) {
  return (
    <Diagram height={226} className={className}>
      <Text x={324} y={26} size={11} tone="subtle">instead of this dual write:</Text>
      <Box x={256} y={34} w={136} h={48} tone="bad" label="commit, then publish" sub="crash in between: lost" size={12} />

      <Box x={8} y={92} w={72} h={48} label="Service" />
      <rect x={100} y={40} width={130} height={152} rx={10} className="fill-none stroke-violet-500" strokeDasharray="6 4" strokeWidth={1.5} />
      <Text x={165} y={58} size={11} weight={700} tone="focus">one transaction</Text>
      <Box x={114} y={68} w={102} h={42} label="orders" sub="INSERT row" />
      <Box x={114} y={130} w={102} h={42} tone="focus" label="outbox" sub="INSERT event" />
      <Arrow from={[80, 116]} to={[98, 116]} />

      <Box x={250} y={130} w={62} h={42} label="Relay" sub="polls" />
      <Box x={330} y={130} w={62} h={42} label="Broker" />
      <Arrow from={[216, 151]} to={[248, 151]} />
      <Arrow from={[312, 151]} to={[328, 151]} />
      <Arrow from={[270, 172]} via={[232, 232]} to={[192, 174]} tone="muted" label="later: mark sent" labelAt={[290, 214]} />

    </Diagram>
  );
}
