import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const creds: [string, string, boolean][] = [
  ["anon key", "public, in the browser", false],
  ["user's JWT", "who is signed in", false],
  ["service_role key", "server only", true],
  ["DB password", "server only", true],
];

/** Two credentials pass through RLS; two skip it, which is why they never go in the browser. */
export default function SupabaseKeys({ className }: QuizDiagramProps) {
  return (
    <Diagram height={236} className={className}>
      <rect x={226} y={26} width={36} height={190} rx={8} className="fill-violet-500/15 stroke-violet-500" strokeWidth={2} />
      <Text x={244} y={126} size={12} weight={700} tone="focus">RLS</Text>
      <Box x={318} y={26} w={74} h={190} tone="muted" label="Tables" size={12} />
      {creds.map(([name, sub, bypass], i) => {
        const y = 30 + i * 46;
        return (
          <g key={name}>
            <Box x={8} y={y} w={128} h={38} tone={bypass ? "focus" : "base"} label={name} sub={sub} size={12} subSize={10} />
            {bypass ? (
              <Arrow from={[136, y + 19]} to={[318, y + 19]} tone="focus" label="skips RLS" labelAt={[181, y + 13]} />
            ) : (
              <>
                <Arrow from={[136, y + 19]} to={[226, y + 19]} tone="good" />
                <Arrow from={[262, y + 19]} to={[318, y + 19]} tone="good" />
              </>
            )}
          </g>
        );
      })}
      <Text x={8} y={230} size={11} tone="good" anchor="start">limited by policies</Text>
      <Text x={200} y={230} size={11} tone="focus" anchor="start">full power: keep off the browser</Text>
    </Diagram>
  );
}
