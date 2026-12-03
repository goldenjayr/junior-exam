import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const line = (x: number, y: number, w: number) => <rect x={x} y={y} width={w} height={7} rx={3.5} className="fill-border-strong" />;

function Page({ x, loaded, reserved }: { x: number; loaded: boolean; reserved: boolean }) {
  const imgH = loaded || reserved ? 52 : 0;
  return (
    <g>
      <rect x={x} y={26} width={88} height={134} rx={6} className="fill-background stroke-border-strong" strokeWidth={1.5} />
      {line(x + 8, 36, 56)}
      {reserved && !loaded && <rect x={x + 8} y={50} width={72} height={imgH} rx={4} className="fill-none stroke-violet-500" strokeDasharray="4 3" strokeWidth={1.5} />}
      {loaded && <rect x={x + 8} y={50} width={72} height={imgH} rx={4} className="fill-violet-500/30" />}
      <g transform={`translate(0 ${imgH})`}>
        {line(x + 8, 58, 70)}
        {line(x + 8, 72, 62)}
        {line(x + 8, 86, 66)}
      </g>
    </g>
  );
}

/** Without width and height the page jumps when the image arrives; with them the space is reserved. */
export default function LayoutShift({ className }: QuizDiagramProps) {
  return (
    <Diagram height={212} className={className}>
      <Text x={104} y={16} size={12} weight={700} tone="bad">No width / height</Text>
      <Text x={296} y={16} size={12} weight={700} tone="good">width and height set</Text>
      <Page x={10} loaded={false} reserved={false} />
      <Page x={110} loaded reserved={false} />
      <Page x={202} loaded={false} reserved />
      <Page x={302} loaded reserved />
      <Text x={54} y={176} size={11} tone="subtle">before</Text>
      <Text x={154} y={176} size={11} tone="subtle">after</Text>
      <Text x={246} y={176} size={11} tone="subtle">before</Text>
      <Text x={346} y={176} size={11} tone="subtle">after</Text>
      <Text x={104} y={198} size={12} tone="bad">text jumps down</Text>
      <Text x={296} y={198} size={12} tone="good">nothing moves</Text>
    </Diagram>
  );
}
