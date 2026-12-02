import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Browser/JS event loop: sync code, then drain ALL microtasks, then ONE task. */
export default function EventLoop({ className }: QuizDiagramProps) {
  return (
    <Diagram height={192} className={className}>
      <Box x={16} y={30} w={124} h={150} tone="base" />
      <Text x={78} y={52} size={13} weight={700}>Call stack</Text>
      <Box x={30} y={66} w={96} h={30} tone="muted" label="script" size={12} />
      <Text x={78} y={124} size={12} tone="subtle">runs to the end;</Text>
      <Text x={78} y={140} size={12} tone="subtle">queued callbacks</Text>
      <Text x={78} y={156} size={12} tone="subtle">start only when</Text>
      <Text x={78} y={172} size={12} tone="subtle">it is empty</Text>

      <Box x={236} y={30} w={150} h={60} tone="focus" label="Microtasks" sub="Promise.then · await" size={13} />
      <Box x={236} y={120} w={150} h={60} label="Tasks" sub="setTimeout · I/O · clicks" size={13} />
      <Arrow from={[236, 60]} to={[144, 82]} tone="focus" label="① drain ALL" labelAt={[190, 58]} />
      <Arrow from={[236, 150]} to={[144, 150]} label="② then ONE" labelAt={[190, 143]} />

    </Diagram>
  );
}
