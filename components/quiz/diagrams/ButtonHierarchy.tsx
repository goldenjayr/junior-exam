import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Diagram, Text } from "./kit";

const labels = ["Save", "Export", "Invite", "Reset", "Archive", "Delete"];

type Kind = "primary" | "secondary" | "ghost";

function Btn({ x, y, label, kind }: { x: number; y: number; label: string; kind: Kind }) {
  const cls = {
    primary: "fill-violet-600 stroke-violet-600",
    secondary: "fill-card stroke-border-strong",
    ghost: "fill-transparent stroke-transparent",
  }[kind];
  return (
    <g>
      <rect x={x} y={y} width={84} height={28} rx={7} className={cls} strokeWidth={1.5} />
      <Text x={x + 42} y={y + 18} size={12} weight={kind === "primary" ? 700 : 600} tone={kind === "primary" ? "white" : "subtle"}>
        {label}
      </Text>
      {kind === "primary" && <rect x={x} y={y} width={84} height={28} rx={7} className="fill-none" />}
    </g>
  );
}

/** A settings panel: six equal primaries vs one primary with the rest stepping back. */
export default function ButtonHierarchy({ className, blankFocus }: QuizDiagramProps) {
  const half = (ox: number, kinds: Kind[]) =>
    labels.map((l, i) => (
      <Btn key={l} x={ox + (i % 2) * 92} y={44 + Math.floor(i / 2) * 38} label={l} kind={kinds[i]} />
    ));
  const panel = (ox: number) => (
    <rect x={ox} y={8} width={184} height={150} rx={10} className="fill-background stroke-border-strong" strokeWidth={1.5} />
  );
  const all: Kind[] = Array(6).fill("primary");
  const one: Kind[] = ["primary", "secondary", "secondary", "ghost", "ghost", "ghost"];
  return (
    <Diagram height={blankFocus ? 170 : 196} className={className}>
      {blankFocus ? (
        <g transform="translate(100 0)">
          {panel(0)}
          <Text x={92} y={30} size={12} weight={700}>Settings</Text>
          {half(4, all)}
        </g>
      ) : (
        <>
          {panel(10)}
          <Text x={102} y={30} size={12} weight={700}>Settings</Text>
          {half(14, all)}
          <Text x={102} y={180} size={12} tone="bad">Everything shouts</Text>
          {panel(206)}
          <Text x={298} y={30} size={12} weight={700}>Settings</Text>
          {half(210, one)}
          <Text x={298} y={180} size={12} tone="good">One primary, the rest step back</Text>
        </>
      )}
    </Diagram>
  );
}
