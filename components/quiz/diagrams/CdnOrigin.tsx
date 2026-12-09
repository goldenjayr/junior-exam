import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** A CDN answers from a nearby saved copy; only a miss travels on to the origin. */
export default function CdnOrigin({ className }: QuizDiagramProps) {
  return (
    <Diagram height={176} className={className}>
      <Box x={8} y={50} w={84} h={56} label="Users" sub="worldwide" />
      <Box x={150} y={40} w={104} h={76} tone="focus" label="CDN edge" sub="saved copies" />
      <Box x={308} y={50} w={84} h={56} tone="muted" label="Origin" sub="your server" />

      <Arrow from={[92, 68]} to={[148, 68]} label="request" labelAt={[120, 60]} />
      <Arrow from={[148, 90]} to={[94, 90]} tone="good" label="hit: fast" labelAt={[121, 108]} />

      <Arrow from={[254, 68]} to={[306, 68]} dashed tone="muted" label="miss" labelAt={[280, 60]} />
      <Arrow from={[306, 90]} to={[256, 90]} dashed tone="muted" label="copy" labelAt={[281, 108]} />

      <Text x={200} y={144} size={12} tone="subtle">Most visits are hits, answered near the user.</Text>
      <Text x={200} y={162} size={12} tone="subtle">Only a miss reaches the origin, and its reply is saved.</Text>
    </Diagram>
  );
}
