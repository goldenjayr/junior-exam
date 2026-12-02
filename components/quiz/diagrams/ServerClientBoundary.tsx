import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** "use client" marks an entry point: its imports join the client bundle; children passed in stay server. */
export default function ServerClientBoundary({ className }: QuizDiagramProps) {
  return (
    <Diagram height={236} className={className}>
      <Box x={150} y={10} w={100} h={42} label="page.tsx" sub="Server" />
      <Box x={14} y={82} w={120} h={42} label="Header" sub="Server" />
      <Box x={14} y={160} w={140} h={42} label="Reviews" sub="Server · sent as children" size={12} />
      <rect x={196} y={70} width={194} height={160} rx={10} className="fill-violet-500/5 stroke-violet-500" strokeDasharray="6 4" strokeWidth={1.5} />
      <Text x={293} y={222} size={11} weight={700} tone="focus">&quot;use client&quot; boundary</Text>
      <Box x={232} y={84} w={122} h={42} tone="focus" label="Cart.tsx" sub="'use client'" />
      <Box x={232} y={152} w={122} h={42} tone="focus" label="QtyButton" sub="Client (imported)" />
      <Arrow from={[170, 52]} to={[96, 80]} />
      <Arrow from={[230, 52]} to={[278, 82]} />
      <Arrow from={[176, 52]} to={[124, 158]} />
      <Arrow from={[293, 126]} to={[293, 150]} tone="focus" label="import" labelAt={[322, 142]} />
      <Arrow from={[156, 181]} to={[230, 112]} dashed label="children" labelAt={[192, 178]} />
    </Diagram>
  );
}
