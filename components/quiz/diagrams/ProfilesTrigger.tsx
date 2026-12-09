import type { QuizDiagramProps } from "@/lib/quiz/diagrams";
import { Arrow, Box, Diagram, Text } from "./kit";

/** Sign-up fills a profile by trigger; policies may trust app_metadata but never user_metadata. */
export default function ProfilesTrigger({ className }: QuizDiagramProps) {
  return (
    <Diagram height={216} className={className}>
      <Box x={8} y={24} w={70} h={48} label="Sign up" size={12} />
      <Arrow from={[78, 48]} to={[104, 48]} />
      <Box x={104} y={20} w={108} h={56} label="auth.users" sub="private, no API" size={12} subSize={10} />
      <Arrow from={[212, 48]} to={[266, 48]} tone="focus" label="trigger" labelAt={[239, 40]} />
      <Box x={266} y={20} w={126} h={56} tone="good" label="public.profiles" sub="id → auth.users(id)" size={12} subSize={10} />
      <Text x={200} y={96} size={11} tone="subtle">your own columns live in profiles, protected by RLS</Text>

      <Text x={200} y={124} size={12} weight={700}>Which claim may a policy trust?</Text>
      <Box x={8} y={134} w={186} h={64} tone="bad" label="user_metadata" sub="the user can edit it" size={12} subSize={11} />
      <Box x={206} y={134} w={186} h={64} tone="good" label="app_metadata" sub="only server code can" size={12} subSize={11} />
      <Text x={101} y={211} size={11} tone="bad">role: “admin” here = self-promotion</Text>
      <Text x={299} y={211} size={11} tone="good">safe for roles</Text>
    </Diagram>
  );
}
