import { gradeAnswer, summarizeAnswer } from "./grade.ts";
import type { AnswerEntry, AnswerValue, QuizMode, QuizQuestion } from "./types.ts";

/**
 * The rules of one quiz sitting, as plain functions over the answers map so they can be tested
 * without React. The page holds the state and calls these; it never grades on its own.
 */
export type Answers = Record<number, AnswerEntry>;

export type QuestionResult = {
  id: number;
  prompt: string;
  topic: QuizQuestion["topic"];
  difficulty: QuizQuestion["difficulty"];
  type: QuizQuestion["type"];
  correct: boolean;
  answer: string;
  explanation?: string;
};

/** True once the person has actually answered (an empty text box or no pick does not count). */
export function hasAnswerValue(v: AnswerValue | null | undefined): boolean {
  if (!v) return false;
  switch (v.type) {
    case "single":
    case "snippet":
      return Boolean(v.id);
    case "multi":
      return v.ids.length > 0;
    case "boolean":
      return typeof v.value === "boolean";
    case "fill":
    case "output":
      return v.text.trim().length > 0;
    case "order":
      return v.order.length > 0;
    case "match":
      return Object.keys(v.pairs).length > 0;
    case "hotspot":
      return Boolean(v.regionId);
  }
}

/** Record an answer unless that question is already locked. */
export function setAnswer(answers: Answers, q: QuizQuestion, value: AnswerValue): Answers {
  if (answers[q.id]?.locked) return answers;
  return { ...answers, [q.id]: { value, locked: false } };
}

/**
 * Leaving an answered question locks it. Practice mode grades it right away so the person sees
 * feedback; assessment mode keeps the result hidden until the end.
 */
export function lockAnswer(answers: Answers, q: QuizQuestion, mode: QuizMode): Answers {
  const entry = answers[q.id];
  if (!entry || entry.locked || !hasAnswerValue(entry.value)) return answers;
  const graded = mode === "practice" ? { correct: gradeAnswer(q, entry.value) } : entry.graded;
  return { ...answers, [q.id]: { ...entry, locked: true, graded } };
}

/** End the sitting: every question is locked and graded once, unanswered ones as wrong. */
export function finishSession(answers: Answers, questions: QuizQuestion[]): { answers: Answers; results: QuestionResult[] } {
  const next: Answers = { ...answers };
  const results = questions.map((q) => {
    const value = answers[q.id]?.value ?? null;
    const correct = gradeAnswer(q, value);
    next[q.id] = { value, locked: true, graded: { correct } };
    return {
      id: q.id,
      prompt: q.prompt,
      topic: q.topic,
      difficulty: q.difficulty,
      type: q.type,
      correct,
      answer: summarizeAnswer(q, value),
      explanation: q.explanation,
    };
  });
  return { answers: next, results };
}

/** How many questions the person got right so far (only graded ones count). */
export const correctCount = (answers: Answers, questions: QuizQuestion[]) =>
  questions.filter((q) => answers[q.id]?.graded?.correct).length;
