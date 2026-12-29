import type { QuizDifficulty, QuizQuestion, QuizTopic } from "../../lib/quiz/types.ts";

export type Frequency = "rarely" | "sometimes" | "often";

/** An empty list means "no limit", so there is no broken "nothing selected" state. */
export type Config = {
  frequency: Frequency;
  topics: QuizTopic[];
  difficulties: QuizDifficulty[];
  /** Hold off during a call. */
  skipCalls: boolean;
};

/** id -> when it was last answered (a running count, not a clock) and how it went. */
export type History = Record<number, { seq: number; correct: boolean }>;

/** Minutes of active work between questions; the app picks a random point in the range. */
export const gaps: Record<Frequency, { min: number; max: number; summary: string }> = {
  rarely: { min: 150, max: 270, summary: "About 2 questions in a full day of work" },
  sometimes: { min: 75, max: 165, summary: "About 4 questions in a full day of work" },
  often: { min: 30, max: 60, summary: "About 10 questions in a full day of work" },
};

export const DEFAULT_CONFIG: Config = { frequency: "sometimes", topics: [], difficulties: [], skipCalls: true };

const RETRY_AFTER = 5;
const RETRY_CHANCE = 0.35;

export function poolFor(all: QuizQuestion[], c: Pick<Config, "topics" | "difficulties">): QuizQuestion[] {
  return all.filter(
    (q) =>
      (!c.topics.length || c.topics.includes(q.topic)) &&
      (!c.difficulties.length || c.difficulties.includes(q.difficulty))
  );
}

/** New questions first; missed ones come back after a few others; then the longest-ago one. */
export function pickQuestion(pool: QuizQuestion[], history: History, random: () => number = Math.random): QuizQuestion | null {
  if (!pool.length) return null;
  const any = (list: QuizQuestion[]) => list[Math.floor(random() * list.length)];
  const latest = Math.max(0, ...Object.values(history).map((h) => h.seq));
  const unseen = pool.filter((q) => !history[q.id]);
  const retry = pool.filter((q) => history[q.id]?.correct === false && latest - history[q.id].seq >= RETRY_AFTER);
  if (retry.length && (!unseen.length || random() < RETRY_CHANCE)) return any(retry);
  if (unseen.length) return any(unseen);
  return pool.reduce((a, b) => (history[b.id].seq < history[a.id].seq ? b : a));
}

export function record(history: History, id: number, correct: boolean): History {
  const latest = Math.max(0, ...Object.values(history).map((h) => h.seq));
  return { ...history, [id]: { seq: latest + 1, correct } };
}
