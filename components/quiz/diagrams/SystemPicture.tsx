import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** The one picture every system starts from, plus optional add-ons. */
export default function SystemPicture({ className }: QuizDiagramProps) {
  return (
    <Diagram height={236} className={className}>
      <Box x={8} y={82} w={70} h={48} label="User" sub="request" />
      <Box x={140} y={82} w={110} h={48} tone="focus" label="App server" sub="your API" />
      <Box x={310} y={82} w={82} h={48} label="Database" sub="stores data" />
      <Arrow from={[78, 106]} to={[138, 106]} label="1" labelAt={[108, 98]} />
      <Arrow from={[250, 106]} to={[308, 106]} label="2" labelAt={[279, 98]} />
      <Arrow from={[310, 122]} via={[200, 168]} to={[80, 124]} tone="muted" label="3. answer goes back" labelAt={[200, 160]} />

      <Text x={195} y={22} size={11} weight={700} tone="subtle">optional add-ons, only when needed</Text>
      <Box x={110} y={30} w={80} h={30} dashed size={12} label="Cache" sub="Redis" subSize={11} />
      <Box x={205} y={30} w={90} h={30} dashed size={12} label="Search" sub="Elasticsearch" subSize={11} />
      <Box x={310} y={30} w={82} h={30} dashed size={12} label="Queue" sub="Kafka" subSize={11} />
      <Arrow from={[170, 82]} to={[160, 62]} tone="muted" dashed />
      <Arrow from={[230, 82]} to={[245, 62]} tone="muted" dashed />
      <Arrow from={[240, 82]} to={[330, 62]} tone="muted" dashed />

      <Text x={200} y={200} size={12} weight={700}>Every system = the data, how it flows,</Text>
      <Text x={200} y={218} size={12} weight={700} tone="bad">and what happens when a box fails</Text>
    </Diagram>
  );
}
