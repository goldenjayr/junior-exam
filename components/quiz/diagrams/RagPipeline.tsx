import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const top = [["Docs", "help center"], ["Chunk", "split"], ["Embed", "vectors"], ["Index", "search store"]] as const;
const bottom = [["Question", "user"], ["Retrieve", "search"], ["Prompt", "+ sources"], ["Answer", "+ citations"]] as const;

/** Retrieval-augmented generation: index ahead of time, retrieve per question. */
export default function RagPipeline({ className }: QuizDiagramProps) {
  const row = (items: readonly (readonly [string, string])[], y: number, focus: number) =>
    items.map(([label, sub], i) => (
      <Box key={label} x={12 + i * 98} y={y} w={82} h={46} tone={i === focus ? "focus" : "base"} label={label} sub={sub} />
    ));
  const arrows = (y: number) =>
    [0, 1, 2].map((i) => <Arrow key={i} from={[94 + i * 98, y]} to={[108 + i * 98, y]} />);
  return (
    <Diagram height={212} className={className}>
      <Text x={12} y={18} size={11} weight={700} tone="subtle" anchor="start">Ahead of time · re-run when docs change</Text>
      {row(top, 26, -1)}
      {arrows(49)}
      <Text x={12} y={130} size={11} weight={700} tone="subtle" anchor="start">Per question</Text>
      {row(bottom, 138, 1)}
      {arrows(161)}
      <Arrow from={[347, 74]} via={[250, 110]} to={[163, 136]} tone="focus" label="matching chunks" labelAt={[306, 124]} />
      <Text x={200} y={204} size={12} tone="subtle">The model answers from text it was handed, not memory</Text>
    </Diagram>
  );
}
