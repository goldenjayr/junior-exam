import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Box, Diagram, Text } from "./kit";

/** Partial prerendering: a static shell with Suspense holes that stream per request. */
export default function PprShell({ className }: QuizDiagramProps) {
  return (
    <Diagram height={250} className={className}>
      <rect x={60} y={8} width={280} height={196} rx={12} className="fill-background stroke-border-strong" strokeWidth={1.5} />
      <Box x={72} y={20} w={256} h={30} tone="muted" label="Header" size={12} />
      <Box x={72} y={60} w={150} h={132} label="Product info" sub="same for everyone" />
      <Box
        x={232}
        y={60}
        w={96}
        h={132}
        tone="focus"
        dashed
        label="For you"
        sub="<Suspense>"
      />
      <Text x={200} y={226} size={12} tone="subtle">solid = prerendered shell (incl. the fallback)</Text>
      <Text x={200} y={242} size={12} tone="subtle">dashed = streamed per request (cookies, user data)</Text>
    </Diagram>
  );
}
