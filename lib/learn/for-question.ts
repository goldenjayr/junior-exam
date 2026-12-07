import { tracks } from "./index.ts";
import { topicPrimers, type TopicPrimer } from "./topic-primers.ts";
import type { Lesson, Track } from "./types.ts";
import { getQuizById } from "../quiz/index.ts";
import type { QuizQuestion } from "../quiz/types.ts";

export type QuestionLearning = {
  question: QuizQuestion;
  /** Lessons whose "Check yourself" list contains this question; first one with an explainer leads. */
  lessons: { track: Track; lesson: Lesson }[];
  primer: TopicPrimer;
};

const lessonIndex = new Map<number, { track: Track; lesson: Lesson }[]>();
for (const track of tracks)
  for (const lesson of track.lessons)
    for (const id of lesson.quizIds ?? []) {
      const list = lessonIndex.get(id) ?? [];
      list.push({ track, lesson });
      lessonIndex.set(id, list);
    }

/** Everything the "Understand this" page needs for one question. Every question has a primer. */
export function learningForQuestion(id: number): QuestionLearning | undefined {
  const question = getQuizById(id);
  if (!question) return undefined;
  const lessons = (lessonIndex.get(id) ?? []).slice().sort((a, b) => Number(!!b.lesson.explainer) - Number(!!a.lesson.explainer));
  return { question, lessons, primer: topicPrimers[question.topic] };
}

/** Prompt a learner can paste into any AI assistant for a deeper beginner explanation. */
export function explainPrompt(q: QuizQuestion, answer: string): string {
  return `Explain this to a complete beginner, with a real-world analogy, a simple diagram described in text, and one common mistake.\n\nQuestion:\n${q.prompt}\n\nCorrect answer:\n${answer}\n\nThen quiz me with two follow-up questions.`;
}
