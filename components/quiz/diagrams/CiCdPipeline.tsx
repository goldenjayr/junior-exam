import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const stages = [
  ["Commit", "small change"],
  ["Build/Test", "CI checks"],
  ["Artifact", "built once"],
  ["Deploy", "staging, prod"],
] as const;

/** Commit → checks → one artifact → deploy; a failing check stops the line. blankLabels numbers the stages. */
export default function CiCdPipeline({ className, blankLabels }: QuizDiagramProps) {
  return (
    <Diagram height={blankLabels ? 84 : 150} className={className}>
      {stages.map(([label, sub], i) => (
        <Box
          key={label}
          x={8 + i * 100}
          y={14}
          w={84}
          h={56}
          tone={i === 1 ? "focus" : "base"}
          label={blankLabels ? String(i + 1) : label}
          sub={blankLabels ? undefined : sub}
          size={blankLabels ? 18 : 13}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[92 + i * 100, 42]} to={[106 + i * 100, 42]} />
      ))}
      {!blankLabels && (
        <>
          <Arrow from={[150, 72]} to={[150, 98]} tone="bad" />
          <Box x={96} y={100} w={108} h={26} tone="bad" label="fail: stop, fix" size={12} />
          <Text x={300} y={92} size={11} tone="subtle">the same image moves</Text>
          <Text x={300} y={106} size={11} tone="subtle">to each stage</Text>
          <Text x={200} y={144} size={12} tone="subtle">Each stage runs only if the one before it passed</Text>
        </>
      )}
    </Diagram>
  );
}
