import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

function Field({ x, y, label, value, placeholder }: { x: number; y: number; label?: string; value?: string; placeholder?: string }) {
  const fy = label ? y + 16 : y;
  return (
    <g>
      {label && <Text x={x} y={y + 10} size={12} weight={700} anchor="start">{label}</Text>}
      <rect x={x} y={fy} width={160} height={28} rx={6} className="fill-background stroke-border-strong" strokeWidth={1.5} />
      <Text x={x + 10} y={fy + 18} size={12} weight={value ? 600 : 500} tone={value ? "fg" : "subtle"} anchor="start">
        {value ?? placeholder ?? ""}
      </Text>
    </g>
  );
}

/** A placeholder vanishes as soon as you type; a label stays. */
export default function PlaceholderLabel({ className }: QuizDiagramProps) {
  return (
    <Diagram height={188} className={className}>
      <Text x={134} y={18} size={12} weight={700} tone="bad">Placeholder as the label</Text>
      <Text x={314} y={18} size={12} weight={700} tone="good">A real label</Text>
      <Text x={8} y={58} size={11} tone="subtle" anchor="start">empty</Text>
      <Text x={8} y={132} size={11} tone="subtle" anchor="start">typing</Text>
      <Field x={54} y={36} placeholder="Email" />
      <Field x={54} y={110} value="ada@exa" />
      <Text x={134} y={174} size={12} tone="bad">What was this field for?</Text>
      <Field x={234} y={36} label="Email" />
      <Field x={234} y={110} label="Email" value="ada@exa" />
      <Text x={314} y={174} size={12} tone="good">The prompt stays put</Text>
    </Diagram>
  );
}
