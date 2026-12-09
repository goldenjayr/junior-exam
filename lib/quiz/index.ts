import { architectureQuestions } from "./bank/architecture.ts";
import { systemDesignAQuestions } from "./bank/system-design-a.ts";
import { systemDesignBQuestions } from "./bank/system-design-b.ts";
import { systemDesignBasicsQuestions } from "./bank/system-design-basics.ts";
import { dataIntensiveQuestions } from "./bank/data-intensive.ts";
import { engineeringAQuestions } from "./bank/engineering-a.ts";
import { engineeringBQuestions } from "./bank/engineering-b.ts";
import { agenticReviewQuestions } from "./bank/agentic-review.ts";
import { agenticDirectingQuestions } from "./bank/agentic-directing.ts";
import { agenticGuardrailsQuestions } from "./bank/agentic-guardrails.ts";
import { aiShippingQuestions } from "./bank/ai-shipping.ts";
import { webSecurityQuestions } from "./bank/web-security.ts";
import { authFlowsQuestions } from "./bank/auth-flows.ts";
import { cssQuestions } from "./bank/css.ts";
import { devopsQuestions } from "./bank/devops.ts";
import { htmlQuestions } from "./bank/html.ts";
import { javascriptQuestions } from "./bank/javascript.ts";
import { nextjsQuestions } from "./bank/nextjs.ts";
import { nodejsQuestions } from "./bank/nodejs.ts";
import { postgresqlQuestions } from "./bank/postgresql.ts";
import { prismaQuestions } from "./bank/prisma.ts";
import { supabaseQuestions } from "./bank/supabase.ts";
import { pythonQuestions } from "./bank/python.ts";
import { reactQuestions } from "./bank/react.ts";
import { tailwindQuestions } from "./bank/tailwind.ts";
import { typescriptQuestions } from "./bank/typescript.ts";
import { renderingQuestions } from "./bank/rendering.ts";
import { uiuxQuestions } from "./bank/uiux.ts";
import { aiQuestions } from "./bank/ai.ts";
import { agenticQuestions } from "./bank/agentic.ts";
import { explainDiagrams } from "./explain-diagrams.ts";
import type { QuizQuestion, QuizTopic } from "./types.ts";

export const quizTopics = [
  "javascript",
  "typescript",
  "tailwind",
  "react",
  "html",
  "css",
  "nodejs",
  "postgresql",
  "prisma",
  "supabase",
  "python",
  "architecture",
  "nextjs",
  "devops",
  "rendering",
  "uiux",
  "ai",
  "agentic",
  "engineering",
] as const satisfies readonly QuizTopic[];

export const quizQuestions: QuizQuestion[] = [
  ...javascriptQuestions,
  ...typescriptQuestions,
  ...tailwindQuestions,
  ...reactQuestions,
  ...htmlQuestions,
  ...cssQuestions,
  ...nodejsQuestions,
  ...postgresqlQuestions,
  ...prismaQuestions,
  ...pythonQuestions,
  ...architectureQuestions,
  ...systemDesignAQuestions,
  ...systemDesignBQuestions,
  ...systemDesignBasicsQuestions,
  ...dataIntensiveQuestions,
  ...nextjsQuestions,
  ...devopsQuestions,
  ...renderingQuestions,
  ...uiuxQuestions,
  ...aiQuestions,
  ...agenticQuestions,
  ...engineeringAQuestions,
  ...engineeringBQuestions,
  ...agenticReviewQuestions,
  ...agenticDirectingQuestions,
  ...agenticGuardrailsQuestions,
  ...aiShippingQuestions,
  ...webSecurityQuestions,
  ...authFlowsQuestions,
  ...supabaseQuestions,
].map((q) => {
  const explainIllustration = q.explainIllustration ?? explainDiagrams.get(q.id);
  return explainIllustration ? { ...q, explainIllustration } : q;
});

const byId = new Map(quizQuestions.map((q) => [q.id, q]));

/** Parse `q` query param: comma-separated ids present in the bank (order preserved). */
export function parseQuizIds(raw: string | null): number[] {
  if (!raw || !raw.trim()) return [];
  const seen = new Set<number>();
  const ids: number[] = [];
  for (const part of raw.split(",")) {
    const n = Number(part.trim());
    if (!Number.isInteger(n) || n <= 0 || seen.has(n) || !byId.has(n)) continue;
    seen.add(n);
    ids.push(n);
  }
  return ids;
}

export function getQuizById(id: number): QuizQuestion | undefined {
  return byId.get(id);
}

