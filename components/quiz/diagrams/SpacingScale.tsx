import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Cards({ x, pads }: { x: number; pads: number[] }) {
  return (
    <g>
      {pads.map((p, i) => {
        const y = 10 + i * 54;
        return (
          <g key={i}>
            <rect x={x} y={y} width={150} height={46} rx={8} className="fill-card stroke-border-strong" strokeWidth={1.5} />
            <rect x={x + p} y={y + p} width={150 - 2 * p} height={8} rx={4} className="fill-border-strong" />
            <rect x={x + p} y={y + p + 14} width={Math.max(24, 90 - p)} height={8} rx={4} className="fill-border" />
          </g>
        );
      })}
    </g>
  );
}

/** Three similar cards: ragged one-off padding vs one token. blankFocus shows only the problem. */
export default function SpacingScale({ className, blankFocus }: QuizDiagramProps) {
  const ragged = [13, 18, 22];
  return (
    <Diagram height={blankFocus ? 180 : 238} className={className}>
      {blankFocus ? (
        <g transform="translate(125 0)">
          <Cards x={0} pads={ragged} />
          {ragged.map((p, i) => (
            <Text key={i} x={160} y={36 + i * 54} size={12} tone="subtle" anchor="start">{p}px</Text>
          ))}
        </g>
      ) : (
        <>
          <Cards x={20} pads={ragged} />
          <line x1={20 + 22} y1={6} x2={20 + 22} y2={172} className="stroke-red-500" strokeDasharray="4 3" strokeWidth={1} />
          <Text x={95} y={184} size={12} tone="bad">13 · 18 · 22px: edges drift</Text>
          <Cards x={230} pads={[16, 16, 16]} />
          <line x1={230 + 16} y1={6} x2={230 + 16} y2={172} className="stroke-emerald-600" strokeDasharray="4 3" strokeWidth={1} />
          <Text x={305} y={184} size={12} tone="good">One token: edges line up</Text>
          {[4, 8, 12, 16, 24, 32].map((v, i) => (
            <g key={v}>
              <rect x={60 + i * 50} y={198} width={v} height={v / 2 + 4} rx={2} className={v === 16 ? "fill-violet-500" : "fill-border-strong"} />
              <Text x={60 + i * 50 + v / 2} y={230} size={11} tone="subtle">{v}</Text>
            </g>
          ))}
          <Text x={14} y={216} size={11} tone="subtle" anchor="start">scale</Text>
        </>
      )}
    </Diagram>
  );
}
