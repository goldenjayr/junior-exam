import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const steps: [string, string, "base" | "focus" | "muted"][] = [
  ["app.ts", "has types", "base"],
  ["tsc", "checks types", "focus"],
  ["app.js", "types erased", "base"],
  ["runtime", "no checks", "muted"],
];
const W = 80;
const GAP = 21;

/** Types exist only at compile time; the emitted JavaScript carries none of them. */
export default function TypeErasure({ className }: QuizDiagramProps) {
  return (
    <Diagram height={196} className={className}>
      <path d={`M8,24 v-6 H${8 + 3 * W + 2 * GAP} v6`} className="fill-none stroke-violet-500" strokeWidth={1.5} />
      <Text x={8 + (3 * W + 2 * GAP) / 2} y={12} size={12} weight={700} tone="focus">compile time: types checked</Text>
      <path d={`M${8 + 3 * (W + GAP)},24 v-6 H${8 + 3 * (W + GAP) + W} v6`} className="fill-none stroke-subtle" strokeWidth={1.5} />
      <Text x={8 + 3 * (W + GAP) + W / 2} y={12} size={12} weight={700} tone="subtle">run time</Text>
      {steps.map(([a, b, t], i) => (
        <Box key={a} x={8 + i * (W + GAP)} y={32} w={W} h={50} tone={t} label={a} sub={b} size={13} subSize={11} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[8 + W + i * (W + GAP) + 2, 57]} to={[8 + (i + 1) * (W + GAP) - 2, 57]} />
      ))}
      <Box x={8} y={104} w={384} h={34} tone="bad" dashed label="JSON from the network is never checked by a type" size={12} />
      <Box x={8} y={148} w={384} h={40} tone="focus" label="enum is the exception: it emits a real object" sub="(a const enum is inlined instead)" size={12} subSize={11} />
    </Diagram>
  );
}
