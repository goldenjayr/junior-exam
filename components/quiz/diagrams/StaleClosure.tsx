import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** An effect with [] keeps the first render's `now`, so every tick sets the same value. */
export default function StaleClosure({ className }: QuizDiagramProps) {
  const ticks = [
    ["tick 1", "setNow(2000)", "1000 → 2000", "good"],
    ["tick 2", "setNow(2000)", "same value: no render", "bad"],
    ["tick 3", "setNow(2000)", "same value: no render", "bad"],
  ] as const;
  return (
    <Diagram height={214} className={className}>
      <Box x={10} y={22} w={118} h={44} label="render 1" sub="now = 1000" />
      <Arrow from={[128, 44]} to={[156, 44]} />
      <Box x={156} y={22} w={234} h={44} tone="focus" label="setInterval callback" sub="created once, closes over now = 1000" size={12} />
      {ticks.map(([t, call, res, tone], i) => (
        <g key={t}>
          <Text x={10 + i * 130 + 55} y={92} size={12} weight={700}>{t}</Text>
          <Box x={10 + i * 130} y={100} w={110} h={40} tone="muted" label={call} size={12} />
          <Arrow from={[65 + i * 130, 142]} to={[65 + i * 130, 158]} />
          <Text x={65 + i * 130} y={174} size={11} tone={tone}>{res}</Text>
        </g>
      ))}
      <Text x={200} y={204} size={12} weight={700} tone="good">fix: setNow(n =&gt; n + 1000)</Text>
    </Diagram>
  );
}
