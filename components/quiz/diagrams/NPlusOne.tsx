import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** N+1 queries vs batching: same data, 101 round trips vs 2. */
export default function NPlusOne({ className }: QuizDiagramProps) {
  return (
    <Diagram height={224} className={className}>
      <Text x={12} y={16} size={12} weight={700} tone="bad" anchor="start">Query in a loop</Text>
      <Box x={12} y={24} w={64} h={84} label="App" />
      <Box x={324} y={24} w={64} h={84} label="DB" />
      <Arrow from={[78, 38]} to={[322, 38]} label="SELECT 100 posts" labelAt={[200, 33]} />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[78, 56 + i * 14]} to={[322, 56 + i * 14]} tone="bad" />
      ))}
      <Text x={200} y={124} size={12} tone="bad">+ 1 author query per post = 101 round trips</Text>

      <Text x={12} y={150} size={12} weight={700} tone="good" anchor="start">Batched</Text>
      <Box x={12} y={158} w={64} h={52} label="App" />
      <Box x={324} y={158} w={64} h={52} label="DB" />
      <Arrow from={[78, 172]} to={[322, 172]} label="SELECT 100 posts" labelAt={[200, 167]} />
      <Arrow from={[78, 198]} to={[322, 198]} tone="good" label="SELECT authors WHERE id IN (…)" labelAt={[200, 193]} />
    </Diagram>
  );
}
