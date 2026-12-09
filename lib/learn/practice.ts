import { getQuizById } from "../quiz/index.ts";
import type { QuizQuestion } from "../quiz/types.ts";
import type { Lesson } from "./types.ts";

const rank = { easy: 0, medium: 1, hard: 2 } as const;

/**
 * Splits a lesson's linked questions into one quick check shown halfway through the walkthrough
 * (the easiest, so it checks the basics) and the rest as the short quiz at the end. A lesson with a
 * single question keeps it for the end.
 */
export function lessonPractice(l: Lesson): { check?: QuizQuestion; checkAfterStep: number; quiz: QuizQuestion[] } {
  const all = (l.quizIds ?? []).map(getQuizById).filter((q): q is QuizQuestion => q !== undefined);
  const steps = l.explainer?.steps.length ?? 0;
  const checkAfterStep = Math.ceil(steps / 2);
  if (all.length < 2 || checkAfterStep < 1 || checkAfterStep >= steps) return { checkAfterStep, quiz: all };
  const check = all.reduce((best, q) => (rank[q.difficulty] < rank[best.difficulty] ? q : best));
  return { check, checkAfterStep, quiz: all.filter((q) => q !== check) };
}
