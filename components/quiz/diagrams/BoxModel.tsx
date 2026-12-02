import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text, blank } from "./kit";

/** CSS box model: margin › border › padding › content. blankLabels numbers them outside-in. */
export default function BoxModel({ className, blankLabels }: QuizDiagramProps) {
  const size = blankLabels ? 18 : 11;
  return (
    <Diagram height={blankLabels ? 198 : 222} className={className}>
      <rect x={12} y={10} width={376} height={180} rx={6} className={blankLabels ? "fill-card-muted stroke-border-strong" : "fill-amber-500/10 stroke-amber-500"} strokeDasharray="5 4" strokeWidth={1.5} />
      <Text x={22} y={blankLabels ? 30 : 27} size={size} weight={700} anchor="start">{blank(blankLabels, "margin", 1)}</Text>
      <rect x={44} y={34} width={312} height={136} rx={4} className={blankLabels ? "fill-card-muted stroke-border-strong" : "fill-border-strong"} strokeWidth={1.5} />
      <Text x={52} y={blankLabels ? 51 : 47} size={size} weight={700} anchor="start">{blank(blankLabels, "border", 2)}</Text>
      <rect x={62} y={52} width={276} height={100} rx={2} className={blankLabels ? "fill-card" : "fill-emerald-500/15"} />
      <Text x={70} y={blankLabels ? 72 : 68} size={size} weight={700} anchor="start">{blank(blankLabels, "padding", 3)}</Text>
      <rect x={120} y={82} width={160} height={42} rx={4} className={blankLabels ? "fill-card-muted stroke-border-strong" : "fill-violet-500/20 stroke-violet-500"} strokeWidth={2} />
      <Text x={200} y={blankLabels ? 110 : 108} size={blankLabels ? 18 : 13} weight={700}>{blank(blankLabels, "content", 4)}</Text>
      {!blankLabels && (
        <Text x={200} y={210} size={11} tone="subtle">
          box-sizing: border-box → width includes padding and border, not margin
        </Text>
      )}
    </Diagram>
  );
}
