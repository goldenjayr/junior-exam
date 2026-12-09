import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Item({ x, y, w, level, text, missing }: { x: number; y: number; w: number; level: string; text: string; missing?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={26} rx={5} className={missing ? "fill-none stroke-red-500" : "fill-card stroke-border-strong"} strokeWidth={1.5} strokeDasharray={missing ? "4 3" : undefined} />
      <Text x={x + 8} y={y + 17} size={12} weight={700} tone={missing ? "bad" : "fg"} anchor="start">{level}</Text>
      <Text x={x + 34} y={y + 17} size={12} tone={missing ? "bad" : "subtle"} anchor="start">{text}</Text>
    </g>
  );
}

/** Heading levels are structure that screen-reader users navigate by; size belongs in CSS. */
export default function HeadingOutline({ className }: QuizDiagramProps) {
  return (
    <Diagram height={184} className={className}>
      <Text x={10} y={16} size={12} weight={700} tone="bad" anchor="start">h1 → h4</Text>
      <Item x={10} y={26} w={176} level="h1" text="Dashboard" />
      <Item x={22} y={56} w={164} level="h2" text="missing" missing />
      <Item x={34} y={86} w={152} level="h3" text="missing" missing />
      <Item x={46} y={116} w={140} level="h4" text="Recent orders" />
      <Text x={10} y={168} size={12} weight={700} tone="bad" anchor="start">outline jumps 1 → 4: a gap</Text>

      <Text x={214} y={16} size={12} weight={700} tone="good" anchor="start">h1 → h2, sized with CSS</Text>
      <Item x={214} y={26} w={176} level="h1" text="Dashboard" />
      <Item x={226} y={56} w={164} level="h2" text="Recent orders" />
      <Text x={214} y={108} size={12} tone="subtle" anchor="start">CSS: h2 &#123; font-size: 1rem &#125;</Text>
      <Text x={214} y={168} size={12} weight={700} tone="good" anchor="start">outline steps 1 → 2: no gap</Text>
    </Diagram>
  );
}
