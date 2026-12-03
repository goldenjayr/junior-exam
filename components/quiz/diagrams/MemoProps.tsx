import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Row({ y, title, fn1, fn2, ok }: { y: number; title: string; fn1: string; fn2: string; ok: boolean }) {
  return (
    <g>
      <Text x={10} y={y - 6} size={12} weight={700} anchor="start">{title}</Text>
      <rect x={10} y={y} width={380} height={62} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
      <Text x={22} y={y + 24} size={12} anchor="start" tone="subtle">item</Text>
      <Text x={22} y={y + 46} size={12} anchor="start" tone="subtle">onSelect</Text>
      <Text x={122} y={y + 24} size={12} weight={600}>obj#1 → obj#1</Text>
      <Text x={122} y={y + 46} size={12} weight={600} tone={ok ? "fg" : "bad"}>{fn1} → {fn2}</Text>
      <Text x={214} y={y + 24} size={13} weight={700} tone="good">=== ✓</Text>
      <Text x={214} y={y + 46} size={13} weight={700} tone={ok ? "good" : "bad"}>{ok ? "=== ✓" : "!== ✗"}</Text>
      <rect x={262} y={y + 12} width={118} height={38} rx={8} className={ok ? "fill-emerald-500/10 stroke-emerald-600" : "fill-red-500/10 stroke-red-500"} strokeWidth={1.5} />
      <Text x={321} y={y + 36} size={12} weight={700} tone={ok ? "good" : "bad"}>{ok ? "Row skipped" : "Row re-renders"}</Text>
    </g>
  );
}

/** memo compares each prop with Object.is: a fresh inline function never matches. */
export default function MemoProps({ className }: QuizDiagramProps) {
  return (
    <Diagram height={200} className={className}>
      <Row y={20} title="onSelect={() => setSelected(id)}" fn1="fn#1" fn2="fn#2" ok={false} />
      <Row y={126} title="onSelect={useCallback(…)}" fn1="fn#1" fn2="fn#1" ok />
    </Diagram>
  );
}
