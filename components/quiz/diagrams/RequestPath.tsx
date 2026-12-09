import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

const hops = [
  ["Client", "browser, app"],
  ["Edge/Proxy", "TLS, routing"],
  ["App", "rules, auth"],
  ["DB", "stores data"],
] as const;

/** One request, hop by hop. blankFocus hides the edge hop; blankLabels numbers every hop. */
export default function RequestPath({ className, blankFocus, blankLabels }: QuizDiagramProps) {
  return (
    <Diagram height={blankLabels ? 84 : 112} className={className}>
      {hops.map(([label, sub], i) => {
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
      {!blankLabels && (
        <>
          <Arrow from={[350, 78]} via={[200, 100]} to={[50, 78]} tone="muted" />
          <Text x={200} y={104} size={11} tone="subtle">the response travels back the same way</Text>
        </>
      )}
    </Diagram>
  );
}
