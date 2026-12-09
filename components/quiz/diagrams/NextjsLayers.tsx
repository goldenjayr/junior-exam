import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const layers = [
  ["Browser", "request"],
  ["Proxy", "proxy.ts"],
  ["Server", "RSC · route.ts"],
  ["Data", "DB · APIs"],
] as const;

/** Next.js request order. blankFocus hides Proxy; blankLabels numbers every layer. */
export default function NextjsLayers({ className, blankFocus, blankLabels }: QuizDiagramProps) {
  const showExtras = !blankLabels && !blankFocus;
  return (
    <Diagram height={showExtras ? 136 : 84} className={className}>
      {layers.map(([label, sub], i) => {
        const focus = i === 1;
        const hidden = blankLabels || (blankFocus && focus);
        return (
          <Box
            key={label}
            x={8 + i * 100}
            y={14}
            w={84}
            h={56}
            tone={focus ? "focus" : "base"}
            label={blankLabels ? String(i + 1) : hidden ? "?" : label}
            sub={hidden ? undefined : sub}
            size={hidden ? 18 : 13}
          />
        );
      })}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} from={[92 + i * 100, 42]} to={[106 + i * 100, 42]} />
      ))}
      {showExtras && (
        <>
          <Arrow from={[150, 72]} via={[100, 104]} to={[50, 72]} tone="focus" dashed />
          <Text x={100} y={104} size={11} tone="focus">may redirect early</Text>
          <Text x={300} y={92} size={11} tone="subtle">fetch data and render</Text>
          <Text x={200} y={128} size={12} tone="subtle">Proxy runs first: quick redirects, no heavy work</Text>
        </>
      )}
    </Diagram>
  );
}
