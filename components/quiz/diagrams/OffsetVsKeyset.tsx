import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

/** OFFSET still reads and discards every skipped row; keyset seeks straight to the page. */
export default function OffsetVsKeyset({ className }: QuizDiagramProps) {
  return (
    <Diagram height={196} className={className}>
      <Text x={10} y={18} size={12} weight={700} anchor="start">OFFSET 100000 LIMIT 20</Text>
      <rect x={10} y={28} width={320} height={26} rx={6} className="fill-red-500/10 stroke-red-500" strokeDasharray="4 3" strokeWidth={1.5} />
      <Text x={170} y={45} size={11} tone="bad">reads 100,000 rows and throws them away</Text>
      <rect x={334} y={28} width={56} height={26} rx={6} className="fill-violet-500/25 stroke-violet-500" strokeWidth={1.5} />
      <Text x={362} y={45} size={11} weight={700}>20 rows</Text>

      <Text x={10} y={96} size={12} weight={700} anchor="start">WHERE created_at &lt; $last LIMIT 20</Text>
      <rect x={10} y={106} width={44} height={26} rx={6} className="fill-emerald-500/15 stroke-emerald-600" strokeWidth={1.5} />
      <Text x={32} y={123} size={11} weight={700}>seek</Text>
      <rect x={60} y={106} width={56} height={26} rx={6} className="fill-violet-500/25 stroke-violet-500" strokeWidth={1.5} />
      <Text x={88} y={123} size={11} weight={700}>20 rows</Text>
      <Text x={126} y={123} size={11} tone="subtle" anchor="start">an index jumps to the last seen row</Text>

      <Text x={200} y={168} size={12} tone="bad">deep pages get slower and slower</Text>
      <Text x={200} y={186} size={12} tone="good">keyset costs the same on every page (add a tie-breaker column)</Text>
    </Diagram>
  );
}
