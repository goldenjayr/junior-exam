import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram } from "./kit";

const steps: [string, string, "base" | "focus" | "muted"][] = [
  ["app.ts", "has types", "base"],
  ["tsc", "checks types", "focus"],
  ["app.js", "types erased", "base"],
  ["runtime", "no type checks", "muted"],
];

/** Types exist only at compile time; the emitted JavaScript carries none of them. */
export default function TypeErasure({ className }: QuizDiagramProps) {
  return (
    <Diagram height={178} className={className}>
      {steps.map(([a, b, t], i) => (
        <Box key={a} x={8 + i * 98} y={20} w={88} h={50} tone={t} label={a} sub={b} size={13} subSize={11} />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[96 + i * 98, 45]} to={[106 + i * 98, 45]} />
      ))}
      <Box x={8} y={96} w={384} h={30} tone="bad" dashed label="JSON from the network is never checked by a type" size={12} />
      <Box x={8} y={134} w={384} h={30} tone="focus" label="enum is the exception: it emits a real object (const enum is inlined)" size={11} />
    </Diagram>
  );
}
