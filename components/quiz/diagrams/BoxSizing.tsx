import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const S = 2; // 2 units per CSS px

function Bar({ y, x, border, pad, content, label, total }: { y: number; x: number; border: number; pad: number; content: number; label: string; total: string }) {
  const segs: [number, string][] = [
    [border, "fill-foreground/40"],
    [pad, "fill-emerald-500/30"],
    [content, "fill-violet-500/30"],
    [pad, "fill-emerald-500/30"],
    [border, "fill-foreground/40"],
  ];
  const totalW = 2 * border + 2 * pad + content;
  return (
    <g>
      <Text x={12} y={y - 8} size={12} weight={700} anchor="start">{label}</Text>
      {segs.map(([w, cls], i) => (
        <rect key={i} x={x + segs.slice(0, i).reduce((a, [sw]) => a + sw * S, 0)} y={y} width={w * S} height={30} className={cls} />
      ))}
      <rect x={x} y={y} width={totalW * S} height={30} rx={2} className="fill-none stroke-foreground" strokeWidth={1.5} />
      <path d={`M${x},${y + 38} v6 H${x + totalW * S} v-6`} className="fill-none stroke-subtle" strokeWidth={1.5} />
      <Text x={x + (totalW * S) / 2} y={y + 60} size={12} weight={700}>{total}</Text>
    </g>
  );
}

/** Same CSS (width 100, padding 10, border 5): content-box adds them, border-box includes them. */
export default function BoxSizing({ className }: QuizDiagramProps) {
  return (
    <Diagram height={250} className={className}>
      <rect x={24} y={36} width={46} height={30} rx={2} className="fill-none stroke-amber-500" strokeDasharray="4 3" strokeWidth={1.5} />
      <rect x={330} y={36} width={46} height={30} rx={2} className="fill-none stroke-amber-500" strokeDasharray="4 3" strokeWidth={1.5} />
      <Text x={47} y={55} size={11} tone="subtle">margin</Text>
      <Text x={353} y={55} size={11} tone="subtle">margin</Text>
      <Bar y={36} x={70} border={5} pad={10} content={100} label="content-box (the default)" total="130px: 100 + 2×10 + 2×5" />
      <Bar y={140} x={70} border={5} pad={10} content={70} label="border-box" total="100px: padding and border included" />
      <g transform="translate(0 222)">
        {[
          ["fill-violet-500/30", "content"],
          ["fill-emerald-500/30", "padding"],
          ["fill-foreground/40", "border"],
        ].map(([cls, l], i) => (
          <g key={l}>
            <rect x={12 + i * 82} y={0} width={14} height={14} rx={3} className={cls} />
            <Text x={32 + i * 82} y={12} size={11} tone="subtle" anchor="start">{l}</Text>
          </g>
        ))}
        <rect x={262} y={0} width={14} height={14} rx={3} className="fill-none stroke-amber-500" strokeDasharray="3 2" strokeWidth={1.5} />
        <Text x={282} y={12} size={11} tone="subtle" anchor="start">margin: outside</Text>
      </g>
    </Diagram>
  );
}
