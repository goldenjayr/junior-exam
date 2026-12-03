import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Diagram, Text } from "./kit";

function Rows({ x, y, w, title, rows, hot }: { x: number; y: number; w: number; title: string; rows: string[]; hot?: number[] }) {
  return (
    <g>
      <Text x={x} y={y - 6} size={12} weight={700} anchor="start">{title}</Text>
      {rows.map((r, i) => (
        <g key={i}>
          <rect x={x} y={y + i * 26} width={w} height={22} rx={5} className={hot?.includes(i) ? "fill-red-500/10 stroke-red-500" : "fill-card stroke-border-strong"} strokeWidth={1.25} />
          <Text x={x + 8} y={y + 15 + i * 26} size={11} weight={600} anchor="start">{r}</Text>
        </g>
      ))}
    </g>
  );
}

/** Joining before aggregating repeats a user's credit once per order. */
export default function JoinFanOut({ className }: QuizDiagramProps) {
  return (
    <Diagram height={222} className={className}>
      <Rows x={10} y={30} w={92} title="users" rows={["1 · credit 100", "2 · credit 50"]} />
      <Rows x={10} y={110} w={92} title="orders" rows={["a · user 1", "b · user 1", "c · user 2"]} />
      <Arrow from={[106, 100]} to={[150, 100]} tone="muted" label="JOIN" labelAt={[128, 92]} />
      <Rows x={152} y={30} w={238} title="users JOIN orders: one row per order" rows={["user 1 · order a · credit 100", "user 1 · order b · credit 100", "user 2 · order c · credit 50"]} hot={[0, 1]} />
      <Text x={152} y={134} size={11} tone="bad" anchor="start">user 1&apos;s 100 appears twice</Text>
      <rect x={152} y={148} width={238} height={34} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Text x={271} y={170} size={13} weight={700}>SUM(credit) = 100 + 100 + 50 = 250</Text>
      <Text x={200} y={208} size={12} tone="good">the real total is 150: aggregate before joining</Text>
    </Diagram>
  );
}
