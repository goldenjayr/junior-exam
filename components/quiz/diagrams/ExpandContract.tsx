import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text, blank } from "./kit";

// [step, sub, what the app does with the old column, with the new column, is the new column backfilled]
const steps: [string, string, string, string, boolean][] = [
  ["Expand", "add column", "read+write", "empty", false],
  ["Dual-write", "write both", "read+write", "writes", false],
  ["Backfill", "copy rows", "read+write", "writes", true],
  ["Read new", "flip reads", "writes", "read+write", true],
  ["Contract", "drop old", "dropped", "read+write", true],
];

/** Zero-downtime column change: what the app reads and writes at each step. */
export default function ExpandContract({ className, blankLabels }: QuizDiagramProps) {
  return (
    <Diagram height={blankLabels ? 84 : 212} className={className}>
      {steps.map(([label, sub, oldUse, newUse, filled], i) => {
        const x = 8 + i * 79;
        return (
          <g key={label}>
            <Box x={x} y={14} w={66} h={56} label={blank(blankLabels, label, i + 1)} sub={blankLabels ? undefined : sub} size={blankLabels ? 18 : 12} />
            {!blankLabels && (
              <>
                <Box x={x} y={100} w={66} h={26} tone={oldUse === "dropped" ? "muted" : "base"} dashed={oldUse === "dropped"} label={oldUse} size={11} />
                <Box x={x} y={150} w={66} h={26} tone={filled ? "base" : "muted"} dashed={!filled} label={newUse} size={11} />
              </>
            )}
          </g>
        );
      })}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} from={[74 + i * 79, 42]} to={[85 + i * 79, 42]} />
      ))}
      {!blankLabels && (
        <>
          <Text x={8} y={94} size={11} tone="subtle" anchor="start">old column</Text>
          <Text x={8} y={144} size={11} tone="subtle" anchor="start">new column (dashed = not backfilled yet)</Text>
          <Text x={200} y={200} size={12} tone="subtle">No step breaks the app version that is still running</Text>
        </>
      )}
    </Diagram>
  );
}
