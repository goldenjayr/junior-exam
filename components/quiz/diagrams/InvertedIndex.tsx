import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Store each word with the documents it appears in; search is one lookup. */
export default function InvertedIndex({ className }: QuizDiagramProps) {
  return (
    <Diagram height={222} className={className}>
      <Text x={80} y={16} size={12} weight={700}>Documents</Text>
      <Box x={8} y={26} w={144} h={30} size={11} label="doc 1: the cat sat" />
      <Box x={8} y={64} w={144} h={30} size={11} label="doc 2: a dog barked" />
      <Box x={8} y={102} w={144} h={30} size={11} label="doc 3: cat and dog" />
      <Text x={300} y={16} size={12} weight={700}>Inverted index</Text>
      <Text x={236} y={40} size={11} weight={700} tone="subtle">word</Text>
      <Text x={346} y={40} size={11} weight={700} tone="subtle">in docs</Text>
      <Box x={196} y={48} w={80} h={26} size={12} tone="focus" label="cat" />
      <Box x={296} y={48} w={96} h={26} size={12} tone="focus" label="1, 3" />
      <Box x={196} y={82} w={80} h={26} size={12} label="dog" />
      <Box x={296} y={82} w={96} h={26} size={12} label="2, 3" />
      <Box x={196} y={116} w={80} h={26} size={12} label="sat" />
      <Box x={296} y={116} w={96} h={26} size={12} label="1" />
      <Arrow from={[276, 61]} to={[294, 61]} tone="focus" />
      <Arrow from={[276, 95]} to={[294, 95]} />
      <Arrow from={[276, 129]} to={[294, 129]} />
      <Arrow from={[154, 78]} to={[194, 78]} tone="muted" label="flip" labelAt={[174, 70]} />
      <Text x={200} y={178} size={12} weight={700} tone="good">search &quot;cat&quot; = one lookup → docs 1, 3</Text>
      <Text x={200} y={198} size={11} tone="bad">no index: read every document</Text>
      <Text x={200} y={214} size={11} tone="subtle">Elasticsearch works this way</Text>
    </Diagram>
  );
}
