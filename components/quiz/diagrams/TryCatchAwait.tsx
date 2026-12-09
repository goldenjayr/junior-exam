import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

function Col({ x, title, tone, steps }: { x: number; title: string; tone: "bad" | "good"; steps: string[] }) {
  return (
    <g>
      <Text x={x + 88} y={16} size={12} weight={700} tone={tone}>{title}</Text>
      {steps.map((s, i) => (
        <g key={s}>
          <Box x={x} y={26 + i * 42} w={176} h={32} tone={i === steps.length - 1 ? tone : "base"} dashed={i === steps.length - 1 && tone === "bad"} label={s} size={12} />
          {i < steps.length - 1 && <Arrow from={[x + 88, 58 + i * 42]} to={[x + 88, 68 + i * 42]} />}
        </g>
      ))}
    </g>
  );
}

/** Without await the function leaves the try before the promise rejects. */
export default function TryCatchAwait({ className }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      <Col x={10} title="return fetchUser(id)" tone="bad" steps={["enter try", "return the pending promise", "function and try are done", "rejects: catch never runs"]} />
      <Text x={98} y={204} size={12} weight={700} tone="bad">the caller gets the error</Text>
      <Text x={302} y={204} size={12} weight={700} tone="good">the error is handled here</Text>
      <Col x={214} title="return await fetchUser(id)" tone="good" steps={["enter try", "await: wait inside try", "it rejects: catch runs", "return null"]} />
    </Diagram>
  );
}
