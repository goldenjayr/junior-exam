import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const steps: [string, string, "base" | "focus"][] = [
  ["request", "POST /users", "base"],
  ["parser", "json()", "focus"],
  ["auth", "middleware", "base"],
  ["route", "handler", "base"],
  ["response", "JSON", "base"],
];

/** Express runs middleware in registration order; errors skip to a 4-argument handler. */
export default function MiddlewarePipeline({ className }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      {steps.map(([a, b, t], i) => (
        <Box key={a} x={6 + i * 80} y={22} w={72} h={50} tone={t} label={a} sub={b} size={12} subSize={11} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[78 + i * 80, 47]} to={[86 + i * 80, 47]} />
      ))}
      <Arrow from={[246, 74]} via={[246, 112]} to={[190, 126]} tone="bad" dashed label="throws" labelAt={[272, 108]} />
      <Box x={30} y={128} w={270} h={36} tone="bad" label="(err, req, res, next) =&gt; …" sub="exactly four parameters" size={12} subSize={11} />
      <Arrow from={[300, 146]} to={[326, 146]} tone="bad" />
      <Text x={332} y={150} size={11} tone="bad" anchor="start">JSON error</Text>
      <Text x={200} y={186} size={11} tone="subtle">registered in order: the body parser must come before the route</Text>
      <Text x={200} y={204} size={11} tone="subtle">with three parameters Express won&apos;t treat it as the error handler</Text>
    </Diagram>
  );
}
