import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

function Stack({ cx, items }: { cx: number; items: [string, number][] }) {
  return (
    <g>
      {items.map(([label, w], i) => (
        <g key={label}>
          <rect x={cx - w / 2} y={30 + i * 38} width={w} height={28} rx={7} className={i === 0 ? "fill-violet-500/15 stroke-violet-500" : i === items.length - 1 ? "fill-card-muted stroke-border-strong" : "fill-card stroke-border-strong"} strokeWidth={1.5} strokeDasharray={label === "never" ? "4 3" : undefined} />
          <Text x={cx} y={49 + i * 38} size={12} weight={700}>{label}</Text>
          {i > 0 && <Arrow from={[cx, 30 + i * 38]} to={[cx, 59 + (i - 1) * 38]} tone="muted" />}
        </g>
      ))}
    </g>
  );
}

/** Each type is assignable to the one above it: fewer values qualify as you go down. */
export default function TypeLattice({ className }: QuizDiagramProps) {
  return (
    <Diagram height={262} className={className}>
      <Text x={100} y={16} size={12} weight={700}>primitives and literals</Text>
      <Stack cx={100} items={[["unknown", 170], ["string | number", 146], ["string", 116], ['"admin"', 88], ["never", 60]]} />
      <Text x={300} y={16} size={12} weight={700}>object shapes</Text>
      <Stack cx={300} items={[["unknown", 170], ["object", 150], ["{ id }", 130], ["{ id, name }", 116], ["{ id, name: 'Ada' }", 128]]} />
      <Text x={200} y={236} size={12} weight={700}>↑ each type can be assigned to the one above it</Text>
      <Text x={200} y={254} size={12} tone="subtle">going down, fewer values fit: the type is narrower</Text>
    </Diagram>
  );
}
