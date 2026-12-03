import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

function Items({ x, y, dir }: { x: number; y: number; dir: "row" | "column" }) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={dir === "row" ? x + 14 + i * 46 : x + 14}
          y={dir === "row" ? y + 38 : y + 28 + i * 30}
          width={dir === "row" ? 38 : 40}
          height={dir === "row" ? 34 : 24}
          rx={5}
          className="fill-violet-500/20 stroke-violet-500"
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
}

/** Which axis justify-content and align-items control flips with flex-direction. */
export default function FlexAxes({ className }: QuizDiagramProps) {
  return (
    <Diagram height={214} className={className}>
      <Text x={95} y={18} size={12} weight={700}>flex-direction: row</Text>
      <rect x={10} y={26} width={170} height={116} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Items x={10} y={26} dir="row" />
      <Arrow from={[18, 40]} to={[170, 40]} tone="focus" label="main" labelAt={[150, 58]} />
      <Arrow from={[18, 40]} to={[18, 134]} label="cross" labelAt={[34, 130]} />

      <Text x={295} y={18} size={12} weight={700}>flex-direction: column</Text>
      <rect x={210} y={26} width={170} height={116} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Items x={210} y={26} dir="column" />
      <Arrow from={[218, 34]} to={[218, 136]} tone="focus" label="main" labelAt={[240, 154]} />
      <Arrow from={[218, 34]} to={[370, 34]} label="cross" labelAt={[346, 56]} />

      <Text x={200} y={174} size={12} weight={700} tone="focus">justify-content → the main axis</Text>
      <Text x={200} y={194} size={12} weight={700} tone="subtle">align-items → the cross axis</Text>
    </Diagram>
  );
}
