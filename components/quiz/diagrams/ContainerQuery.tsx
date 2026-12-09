import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const bar = (x: number, y: number, w: number) => <rect x={x} y={y} width={w} height={7} rx={3.5} className="fill-border-strong" />;

/** One wide screen, two slots of different width: a card should react to its own slot. */
export default function ContainerQuery({ className }: QuizDiagramProps) {
  return (
    <Diagram height={206} className={className}>
      <rect x={10} y={8} width={380} height={140} rx={10} className="fill-background stroke-border-strong" strokeWidth={1.5} />
      <Text x={22} y={24} size={12} tone="subtle" anchor="start">one wide viewport</Text>

      <rect x={24} y={34} width={104} height={102} rx={8} className="fill-none stroke-violet-500" strokeDasharray="5 4" strokeWidth={1.5} />
      <Text x={76} y={50} size={12} tone="focus">narrow: stacks</Text>
      <rect x={34} y={58} width={84} height={30} rx={5} className="fill-border" />
      {bar(34, 96, 70)}
      {bar(34, 110, 50)}

      <rect x={140} y={34} width={238} height={102} rx={8} className="fill-none stroke-violet-500" strokeDasharray="5 4" strokeWidth={1.5} />
      <Text x={259} y={50} size={12} tone="focus">wide: side by side</Text>
      <rect x={150} y={62} width={64} height={56} rx={5} className="fill-border" />
      {bar(224, 70, 120)}
      {bar(224, 86, 150)}
      {bar(224, 102, 100)}

      <Text x={200} y={170} size={12} tone="bad">@media: reads the screen, so both slots get the same answer</Text>
      <Text x={200} y={190} size={12} tone="good">@container: each card reads the width of its own slot</Text>
    </Diagram>
  );
}
