import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text, blank } from "./kit";

const rungs = [
  ["Origin & importance", "UA · author · inline · !important"],
  ["Cascade layers", "later wins; unlayered beats all"],
  ["Specificity", "(IDs, classes, types)"],
  ["Source order", "last declaration wins"],
] as const;

/** How the cascade picks a winner: each rung only breaks ties left by the one above. */
export default function Cascade({ className, blankLabels }: QuizDiagramProps) {
  return (
    <Diagram height={232} className={className}>
      {rungs.map(([label, sub], i) => (
        <Box
          key={label}
          x={12}
          y={10 + i * 52}
          w={214}
          h={40}
          tone={i === 2 ? "focus" : "base"}
          label={blank(blankLabels, label, i + 1)}
          sub={blankLabels ? undefined : sub}
          size={blankLabels ? 16 : 12}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[119, 50 + i * 52]} to={[119, 62 + i * 52]} />
      ))}
      {!blankLabels && (
        <>
          <Text x={246} y={112} size={11} tone="subtle" anchor="start">selector</Text>
          <Text x={388} y={112} size={11} tone="subtle" anchor="end">ID, class, type</Text>
          <Text x={246} y={130} size={12} weight={700} anchor="start">#nav a</Text>
          <Text x={388} y={130} size={12} weight={700} tone="focus" anchor="end">1, 0, 1 wins</Text>
          <Text x={246} y={148} size={12} weight={700} anchor="start">.nav .link</Text>
          <Text x={388} y={148} size={12} tone="subtle" anchor="end">0, 2, 0</Text>
          <Text x={246} y={166} size={12} weight={700} anchor="start">:where(#nav) a</Text>
          <Text x={388} y={166} size={12} tone="subtle" anchor="end">0, 0, 1</Text>
          <Text x={200} y={222} size={12} tone="subtle">
            A step only matters when every step above it is a tie
          </Text>
        </>
      )}
    </Diagram>
  );
}
