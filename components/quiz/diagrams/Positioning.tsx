import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

/** absolute is measured from nearest positioned ancestor; fixed from the viewport. */
export default function Positioning({ className }: QuizDiagramProps) {
  return (
    <Diagram height={212} className={className}>
      <rect x={10} y={8} width={380} height={166} rx={10} className="fill-background stroke-border-strong" strokeWidth={1.5} />
      <Text x={22} y={26} size={12} weight={700} tone="subtle" anchor="start">viewport</Text>

      <rect x={40} y={40} width={230} height={120} rx={8} className="fill-card stroke-violet-500" strokeDasharray="6 4" strokeWidth={1.75} />
      <Text x={52} y={60} size={12} weight={700} tone="focus" anchor="start">position: relative</Text>
      <Text x={52} y={76} size={11} tone="subtle" anchor="start">nearest positioned ancestor</Text>

      <rect x={180} y={100} width={74} height={30} rx={6} className="fill-violet-600" />
      <Text x={217} y={119} size={12} weight={700} tone="white">absolute</Text>
      <Arrow from={[217, 40]} to={[217, 98]} tone="focus" label="top" labelAt={[240, 92]} />
      <Arrow from={[40, 115]} to={[178, 115]} tone="focus" label="left" labelAt={[112, 108]} />
      <Text x={155} y={150} size={11} tone="subtle">offsets start at this box</Text>

      <rect x={296} y={110} width={58} height={30} rx={6} className="fill-card stroke-foreground" strokeWidth={1.75} />
      <Text x={325} y={129} size={12} weight={700}>fixed</Text>
      <Arrow from={[354, 125]} to={[385, 125]} label="right" labelAt={[371, 117]} />
      <Arrow from={[325, 140]} to={[325, 169]} />
      <Text x={334} y={162} size={11} tone="subtle" anchor="start">bottom</Text>
      <Text x={325} y={66} size={11} tone="subtle">measured from</Text>
      <Text x={325} y={80} size={11} tone="subtle">the viewport,</Text>
      <Text x={325} y={94} size={11} tone="subtle">even on scroll</Text>

      <Text x={200} y={198} size={12} tone="subtle">absolute: from its ancestor · fixed: from the viewport</Text>
    </Diagram>
  );
}
