import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Tool use: the model only proposes calls; your handler decides. Untrusted text can steer the model. */
export default function ToolTrustBoundary({ className }: QuizDiagramProps) {
  return (
    <Diagram height={226} className={className}>
      <rect x={8} y={10} width={116} height={190} rx={10} className="fill-red-500/5 stroke-red-500" strokeDasharray="5 4" strokeWidth={1.5} />
      <Text x={66} y={28} size={11} weight={700} tone="bad">untrusted text</Text>
      <Box x={18} y={42} w={96} h={34} tone="muted" label="user message" size={12} />
      <Box x={18} y={90} w={96} h={34} tone="muted" label="email body" size={12} />
      <Box x={18} y={138} w={96} h={34} tone="muted" label="web page" size={12} />

      <Box x={150} y={78} w={92} h={60} label="Model" sub="proposes calls" />

      <rect x={266} y={10} width={126} height={190} rx={10} className="fill-emerald-500/5 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth={1.5} />
      <Text x={329} y={28} size={11} weight={700} tone="good">your code</Text>
      <Box x={278} y={44} w={102} h={60} tone="focus" label="Tool handler" sub="auth + validate" />
      <Box x={278} y={146} w={102} h={40} label="DB · APIs" size={12} />

      <Arrow from={[114, 59]} to={[148, 96]} tone="muted" />
      <Arrow from={[114, 107]} to={[148, 108]} tone="muted" />
      <Arrow from={[114, 155]} to={[148, 120]} tone="muted" />
      <Arrow from={[242, 92]} to={[276, 76]} label="tool call" labelAt={[214, 70]} />
      <Arrow from={[300, 106]} via={[250, 146]} to={[220, 140]} tone="bad" label="result: untrusted" labelAt={[206, 160]} />
      <Arrow from={[329, 106]} to={[329, 144]} tone="good" label="if allowed" labelAt={[358, 130]} />
      <Text x={200} y={218} size={12} tone="subtle">
        Enforce permissions where the call executes
      </Text>
    </Diagram>
  );
}
