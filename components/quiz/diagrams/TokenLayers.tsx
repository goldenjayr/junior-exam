import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const XS = [112, 206, 300];

/** Components point at roles; a theme swaps the values behind the roles in one place. */
export default function TokenLayers({ className }: QuizDiagramProps) {
  return (
    <Diagram height={198} className={className}>
      <Text x={10} y={44} size={12} weight={700} anchor="start">Components</Text>
      {["Card", "Input", "Button"].map((l, i) => (
        <Box key={l} x={XS[i]} y={26} w={88} h={30} label={l} size={12} />
      ))}

      <Text x={10} y={102} size={12} weight={700} anchor="start">Tokens</Text>
      <Text x={10} y={117} size={11} tone="subtle" anchor="start">role, not colour</Text>
      {["--surface", "--text-muted", "--accent"].map((l, i) => (
        <Box key={l} x={XS[i]} y={88} w={88} h={30} tone="focus" label={l} size={12} />
      ))}

      <Text x={10} y={170} size={12} weight={700} anchor="start">Values</Text>
      <Text x={10} y={185} size={11} tone="subtle" anchor="start">per theme</Text>
      {[["#ffffff", "dark #111111"], ["#737373", "dark #a1a1a1"], ["#2563eb", "dark #60a5fa"]].map(([v, m], i) => (
        <Box key={v} x={XS[i]} y={146} w={88} h={44} tone="muted" label={v} sub={m} size={12} />
      ))}

      {XS.map((x) => (
        <Arrow key={`a${x}`} from={[x + 44, 58]} to={[x + 44, 86]} />
      ))}
      {XS.map((x) => (
        <Arrow key={`b${x}`} from={[x + 44, 120]} to={[x + 44, 144]} tone="focus" />
      ))}
    </Diagram>
  );
}
