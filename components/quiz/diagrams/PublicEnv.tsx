import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** NEXT_PUBLIC_ values are inlined into the JavaScript bundle when `next build` runs. */
export default function PublicEnv({ className }: QuizDiagramProps) {
  return (
    <Diagram height={228} className={className}>
      <Text x={70} y={14} size={11} weight={700} tone="focus">NEXT_PUBLIC_API_URL</Text>
      <Box x={10} y={22} w={110} h={50} label="next build" sub="value: staging" size={12} subSize={11} />
      <Arrow from={[120, 47]} to={[148, 47]} />
      <Box x={148} y={14} w={238} h={66} tone="focus" label="one Docker image" sub="the bundle has the URL written into it" size={13} subSize={11} />
      <Arrow from={[200, 82]} to={[104, 118]} />
      <Arrow from={[334, 82]} to={[300, 118]} />
      <Box x={20} y={120} w={168} h={46} label="staging deploy" sub="browser sees: staging" size={12} subSize={11} />
      <Box x={212} y={120} w={168} h={46} tone="bad" dashed label="production deploy" sub="browser also sees: staging" size={12} subSize={11} />
      <Text x={200} y={190} size={12} tone="subtle">changing the env var at startup changes nothing in the browser</Text>
      <Text x={200} y={208} size={12} tone="bad">anything NEXT_PUBLIC is readable by every visitor: never a secret</Text>
    </Diagram>
  );
}
