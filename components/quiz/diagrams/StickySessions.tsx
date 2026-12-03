import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Sessions kept in one instance's memory vanish for requests that land elsewhere. */
export default function StickySessions({ className }: QuizDiagramProps) {
  return (
    <Diagram height={232} className={className}>
      <Text x={96} y={16} size={12} weight={700} tone="bad">sessions in process memory</Text>
      <Box x={32} y={26} w={128} h={30} label="Load balancer" size={11} />
      <Arrow from={[70, 58]} to={[50, 100]} tone="muted" label="login" labelAt={[34, 82]} />
      <Arrow from={[122, 58]} to={[142, 100]} tone="bad" label="next request" labelAt={[184, 82]} />
      <Box x={8} y={102} w={84} h={44} tone="good" label="Instance A" sub="knows you" size={11} subSize={11} />
      <Box x={104} y={102} w={84} h={44} tone="bad" dashed label="Instance B" sub="who are you?" size={11} subSize={11} />
      <Text x={8} y={178} size={11} tone="bad" anchor="start">random log-outs; sticky sessions</Text>
      <Text x={8} y={192} size={11} tone="bad" anchor="start">only hide it</Text>

      <Text x={300} y={16} size={12} weight={700} tone="good">a shared session store</Text>
      <Box x={236} y={26} w={128} h={30} label="Load balancer" size={11} />
      <Arrow from={[270, 58]} to={[250, 100]} tone="muted" />
      <Arrow from={[330, 58]} to={[350, 100]} tone="muted" />
      <Box x={212} y={102} w={80} h={36} label="Instance A" size={11} />
      <Box x={308} y={102} w={80} h={36} label="Instance B" size={11} />
      <Arrow from={[252, 140]} to={[290, 172]} tone="good" />
      <Arrow from={[348, 140]} to={[310, 172]} tone="good" />
      <Box x={252} y={174} w={96} h={34} tone="good" label="Session store" size={11} />
      <Text x={300} y={226} size={11} tone="good">any instance can serve any request</Text>
    </Diagram>
  );
}
