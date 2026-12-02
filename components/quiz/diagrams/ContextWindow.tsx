import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

/** One request's context window: what the model sees, and which part a prompt cache can reuse. */
export default function ContextWindow({ className }: QuizDiagramProps) {
  const seg = (x: number, w: number, cls: string, dashed?: boolean) => (
    <rect x={x} y={64} width={w} height={48} className={cls} strokeWidth={1.5} strokeDasharray={dashed ? "5 4" : undefined} />
  );
  return (
    <Diagram height={196} className={className}>
      <Text x={200} y={20} size={12} weight={700}>One API request = everything the model sees</Text>
      <Text x={200} y={38} size={12} tone="subtle">nothing carries over from the last call unless you resend it</Text>
      {seg(12, 176, "fill-violet-500/15 stroke-violet-500")}
      {seg(188, 86, "fill-violet-500/5 stroke-violet-500/60")}
      {seg(274, 40, "fill-card stroke-border-strong")}
      {seg(314, 74, "fill-card-muted stroke-border", true)}
      <Text x={100} y={86} size={12} weight={700}>Instructions + docs</Text>
      <Text x={100} y={102} size={11} tone="subtle">identical every call</Text>
      <Text x={231} y={86} size={12} weight={700}>History</Text>
      <Text x={231} y={102} size={11} tone="subtle">grows</Text>
      <Text x={294} y={92} size={12} weight={700}>Q</Text>
      <Text x={351} y={86} size={12} weight={700}>Output</Text>
      <Text x={351} y={102} size={11} tone="subtle">reserved</Text>
      <path d="M14,122 L14,130 L272,130 L272,122" fill="none" className="stroke-violet-500" strokeWidth={1.5} />
      <Text x={143} y={148} size={12} weight={700} tone="focus">cacheable prefix</Text>
      <Text x={143} y={164} size={12} tone="subtle">byte-identical; history only appends</Text>
      <Text x={330} y={148} size={12} tone="subtle">Q is new</Text>
      <Text x={330} y={164} size={12} tone="subtle">each call</Text>
      <Text x={200} y={188} size={12} tone="subtle">The whole bar must fit the context window</Text>
    </Diagram>
  );
}
