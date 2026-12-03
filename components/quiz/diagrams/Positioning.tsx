import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

/** absolute is measured from nearest positioned ancestor; fixed from the viewport. */
export default function Positioning({ className }: QuizDiagramProps) {
  return (
    <Diagram height={212} className={className}>
      <rect x={10} y={8} width={380} height={166} rx={10} className="fill-background stroke-border-strong" strokeWidth={1.5} />
      <Text x={22} y={26} size={11} tone="subtle" anchor="start">viewport</Text>

      <rect x={40} y={40} width={230} height={120} rx={8} className="fill-card stroke-violet-500" strokeDasharray="6 4" strokeWidth={1.75} />
      <Text x={52} y={60} size={12} weight={700} tone="focus" anchor="start">position: relative</Text>
      <Text x={52} y={76} size={11} tone="subtle" anchor="start">nearest positioned ancestor</Text>

      <rect x={188} y={100} width={64} height={30} rx={6} className="fill-violet-600" />
      <Text x={220} y={119} size={12} weight={700} tone="white">absolute</Text>
      <Arrow from={[220, 40]} to={[220, 98]} tone="focus" label="top" labelAt={[246, 70]} />
      <Arrow from={[40, 115]} to={[186, 115]} tone="focus" label="left" labelAt={[112, 108]} />
      <Text x={155} y={150} size={11} tone="subtle">offsets start at this box</Text>

      <rect x={316} y={134} width={62} height={30} rx={6} className="fill-card stroke-foreground" strokeWidth={1.75} />
      <Text x={347} y={153} size={12} weight={700}>fixed</Text>
      <Arrow from={[347, 134]} to={[347, 116]} />
      <Text x={347} y={110} size={11} tone="subtle">viewport</Text>

      <Text x={200} y={196} size={12} tone="subtle">absolute ≠ viewport-relative: that is what fixed does</Text>
    </Diagram>
  );
}
