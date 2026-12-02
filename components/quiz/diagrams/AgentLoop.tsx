import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text, blank } from "./kit";

const steps = [
  ["Goal", "done-when"],
  ["Plan", "reviewed"],
  ["Slice", "one piece"],
  ["Verify", "evidence"],
  ["Encode", "AGENTS.md"],
] as const;

/** The agentic feature loop: small verified slices, lessons encoded so they stick. */
export default function AgentLoop({ className, blankLabels }: QuizDiagramProps) {
  return (
    <Diagram height={206} className={className}>
      {steps.map(([label, sub], i) => (
        <Box
          key={label}
          x={8 + i * 79}
          y={58}
          w={66}
          h={58}
          tone={i === 3 ? "focus" : "base"}
          label={blank(blankLabels, label, i + 1)}
          sub={blankLabels ? undefined : sub}
          size={blankLabels ? 18 : 13}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[74 + i * 79, 87]} to={[85 + i * 79, 87]} />
      ))}
      <Arrow from={[278, 118]} via={[238, 168]} to={[199, 118]} tone="focus" label={blankLabels ? undefined : "next slice"} labelAt={[240, 164]} />
      <Arrow from={[357, 56]} via={[200, 0]} to={[41, 56]} tone="muted" label={blankLabels ? undefined : "better context next time"} labelAt={[200, 22]} />
      {!blankLabels && (
        <Text x={200} y={196} size={11} tone="subtle">A wrong turn costs one slice, not the whole feature</Text>
      )}
    </Diagram>
  );
}
