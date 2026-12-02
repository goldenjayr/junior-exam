import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text, blank } from "./kit";

const steps = [
  ["Trigger", "setState"],
  ["Render", "run fn"],
  ["Commit", "DOM"],
  ["Paint", "browser"],
  ["Effects", "useEffect"],
] as const;

/** React: trigger → render → commit → paint → effects, with the re-render loop. */
export default function ReactRenderCycle({ className, blankLabels }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      {!blankLabels && <Text x={121} y={42} size={11} tone="subtle">state is a snapshot</Text>}
      {!blankLabels && <Text x={355} y={42} size={11} tone="subtle">after paint</Text>}
      {steps.map(([label, sub], i) => (
        <Box
          key={label}
          x={12 + i * 78}
          y={54}
          w={62}
          h={56}
          tone={i === 1 ? "focus" : "base"}
          label={blank(blankLabels, label, i + 1)}
          sub={blankLabels ? undefined : sub}
          size={blankLabels ? 18 : 13}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[74 + i * 78, 82]} to={[90 + i * 78, 82]} />
      ))}
      <Arrow from={[355, 112]} via={[200, 196]} to={[43, 112]} tone="focus" label={blankLabels ? undefined : "setState here → render again"} labelAt={[200, 168]} />
      {!blankLabels && (
        <Text x={200} y={206} size={11} tone="subtle">
          Dev StrictMode mounts twice: effect → cleanup → effect
        </Text>
      )}
    </Diagram>
  );
}
