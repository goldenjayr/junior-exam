import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Box, Diagram, Text } from "./kit";

/** The four ACID guarantees, one tile each. */
export default function AcidFour({ className }: QuizDiagramProps) {
  const tiles: { x: number; y: number; l: string; name: string; line1: string; line2: string }[] = [
    { x: 8, y: 8, l: "A", name: "Atomicity", line1: "all of it happens", line2: "or none of it" },
    { x: 206, y: 8, l: "C", name: "Consistency", line1: "your rules always hold:", line2: "balance never below 0" },
    { x: 8, y: 124, l: "I", name: "Isolation", line1: "simultaneous transactions", line2: "do not step on each other" },
    { x: 206, y: 124, l: "D", name: "Durability", line1: "once saved, stays saved", line2: "even if the server crashes" },
  ];
  return (
    <Diagram height={262} className={className}>
      {tiles.map((t) => (
        <g key={t.l}>
          <Box x={t.x} y={t.y} w={186} h={108} tone="base" />
          <rect x={t.x + 10} y={t.y + 10} width={30} height={30} rx={6} className="fill-violet-500/15 stroke-violet-500" strokeWidth={1.5} />
          <Text x={t.x + 25} y={t.y + 31} size={15} weight={800} tone="focus">{t.l}</Text>
          <Text x={t.x + 50} y={t.y + 31} size={13} weight={700} anchor="start">{t.name}</Text>
          <g className="stroke-violet-500" strokeWidth={1.5} fill="none" transform={`translate(${t.x + 146} ${t.y + 12})`}>
            {t.l === "A" && <path d="M4,16 L12,24 L28,6" />}
            {t.l === "C" && (
              <>
                <rect x={4} y={4} width={24} height={24} rx={3} />
                <path d="M10,16 L14,20 L22,10" />
              </>
            )}
            {t.l === "I" && <path d="M4,8 H28 M4,16 H28 M4,24 H28" strokeDasharray="4 3" />}
            {t.l === "D" && (
              <>
                <ellipse cx={16} cy={8} rx={12} ry={4} />
                <path d="M4,8 v16 a12,4 0 0 0 24,0 v-16" />
              </>
            )}
          </g>
          <Text x={t.x + 93} y={t.y + 64} size={11}>{t.line1}</Text>
          <Text x={t.x + 93} y={t.y + 80} size={11}>{t.line2}</Text>
        </g>
      ))}
      <Text x={200} y={254} size={11} tone="subtle">A C I D: bank, tickets, inventory need them</Text>
    </Diagram>
  );
}
