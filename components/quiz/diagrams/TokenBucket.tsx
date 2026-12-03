import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const tokens = [
  [166, 136],
  [188, 136],
  [210, 136],
  [232, 136],
  [177, 117],
];

/** Tokens drip in at r/s up to B; a request passes the gate only if it can take a token. Not a leaky bucket: requests never queue in the bucket. */
export default function TokenBucket({ className }: QuizDiagramProps) {
  return (
    <Diagram height={238} className={className}>
      <Text x={200} y={16} size={12} weight={700} tone="focus">refill: r tokens per second</Text>
      <path d="M140,56 L140,144 Q140,156 152,156 L248,156 Q260,156 260,144 L260,56" className="fill-card stroke-foreground" strokeWidth={1.75} />
      <Arrow from={[200, 22]} to={[200, 54]} tone="focus" />
      <line x1={140} y1={76} x2={260} y2={76} className="stroke-subtle" strokeDasharray="4 4" strokeWidth={1} />
      <Text x={200} y={94} size={11} tone="subtle">full = B tokens</Text>
      {tokens.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={9} className="fill-violet-500" />
      ))}

      <Box x={8} y={186} w={80} h={42} label="Request" />
      <Box x={150} y={186} w={100} h={42} tone="focus" label="Limiter" sub="token left?" size={12} />
      <Arrow from={[88, 207]} to={[148, 207]} />
      <Arrow from={[200, 158]} to={[200, 184]} tone="focus" dashed label="take 1" labelAt={[226, 176]} />

      <Box x={300} y={150} w={92} h={38} tone="good" label="Allowed" size={12} />
      <Box x={300} y={198} w={92} h={38} tone="bad" label="429" sub="no token" size={12} />
      <Arrow from={[250, 200]} to={[298, 172]} tone="good" label="yes" labelAt={[270, 178]} />
      <Arrow from={[250, 214]} to={[298, 216]} tone="bad" label="no" labelAt={[274, 230]} />
    </Diagram>
  );
}
