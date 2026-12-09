import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const layers = [
  ["Browser", "cache"],
  ["CDN", "edge copy"],
  ["App cache", "e.g. Redis"],
  ["Database", "the truth"],
] as const;

/** A request falls through cache layers until one has a copy; each layer keeps and expires its own copy. */
export default function CacheLayers({ className }: QuizDiagramProps) {
  return (
    <Diagram height={146} className={className}>
      {layers.map(([label, sub], i) => (
        <Box key={label} x={8 + i * 100} y={20} w={84} h={56} tone={i === 3 ? "muted" : "base"} label={label} sub={sub} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[92 + i * 100, 48]} to={[106 + i * 100, 48]} />
      ))}
      <Text x={99} y={14} size={11} tone="subtle">miss →</Text>
      <Text x={199} y={14} size={11} tone="subtle">miss →</Text>
      <Text x={299} y={14} size={11} tone="subtle">miss →</Text>
      <Arrow from={[150, 80]} via={[100, 112]} to={[52, 80]} tone="good" />
      <Text x={100} y={116} size={11} tone="good">CDN hit: sent straight back</Text>
      <Text x={200} y={140} size={12} tone="subtle">A request falls through the layers until one of them answers</Text>
    </Diagram>
  );
}
