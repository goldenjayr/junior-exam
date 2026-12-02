import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Stale-while-revalidate vs immediate expiry, for the first request after data changes. */
export default function SwrTimeline({ className }: QuizDiagramProps) {
  return (
    <Diagram height={232} className={className}>
      <Text x={12} y={18} size={12} weight={700} anchor="start">revalidateTag(tag, &apos;max&apos;), or an expired time window</Text>
      <Box x={12} y={28} w={92} h={48} label="v1 cached" />
      <Box x={120} y={28} w={128} h={48} tone="muted" label="gets v1 (stale)" sub="1st request after" />
      <Box x={264} y={28} w={124} h={48} tone="good" label="v2 built" sub="in the background" />
      <Arrow from={[104, 52]} to={[118, 52]} />
      <Arrow from={[248, 52]} to={[262, 52]} />

      <Text x={12} y={114} size={12} weight={700} anchor="start">updateTag(tag) in a Server Action</Text>
      <Box x={12} y={124} w={92} h={48} label="v1 cached" />
      <Box x={120} y={124} w={128} h={48} tone="focus" label="waits for v2" sub="1st request after" />
      <Box x={264} y={124} w={124} h={48} tone="good" label="v2 cached" sub="for everyone" />
      <Arrow from={[104, 148]} to={[118, 148]} />
      <Arrow from={[248, 148]} to={[262, 148]} />

      <Arrow from={[12, 204]} to={[390, 204]} tone="muted" />
      <line x1={112} y1={182} x2={112} y2={210} className="stroke-subtle" strokeWidth={1.5} strokeDasharray="3 3" />
      <Text x={112} y={224} size={12} tone="subtle">data changes</Text>
      <Text x={386} y={196} size={11} tone="subtle" anchor="end">time</Text>
    </Diagram>
  );
}
