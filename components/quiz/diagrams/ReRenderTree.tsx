import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram } from "./kit";

/** What schedules a render, and what doesn't. */
export default function ReRenderTree({ className }: QuizDiagramProps) {
  return (
    <Diagram height={238} className={className}>
      <Box x={10} y={14} w={104} h={36} tone="muted" label="setState(new)" size={12} />
      <Arrow from={[114, 32]} to={[152, 32]} tone="focus" />
      <Box x={152} y={14} w={104} h={36} tone="focus" label="Parent" sub="re-renders" size={13} />
      {[10, 140, 270].map((x) => (
        <Arrow key={x} from={[204, 52]} to={[x + 60, 102]} tone={x === 140 ? "muted" : "focus"} dashed={x === 140} />
      ))}
      <Box x={10} y={104} w={120} h={52} tone="focus" label="Child" sub="new prop value" />
      <Box x={140} y={104} w={120} h={52} tone="muted" dashed label="memo Child" sub="same props: skipped" />
      <Box x={270} y={104} w={120} h={52} tone="focus" label="Context reader" sub="context changed" size={12} />
      <Box x={60} y={184} w={280} h={40} tone="bad" dashed label="ref.current = … or a plain variable" sub="changes nothing React tracks: no render" size={12} />
    </Diagram>
  );
}
