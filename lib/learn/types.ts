import type { QuizDiagramKey } from "../quiz/diagram-keys.ts";

/** A picture the explainer can show; `key` is a quiz diagram key. */
export type ExplainerDiagram = { key: QuizDiagramKey; alt: string; caption?: string };

/** A beginner-first walkthrough: plain words, one picture per step, no assumed jargon. */
export type Explainer = {
  /** Explain it like they have never heard the term: 2–3 short sentences. */
  eli5: string;
  /** The walkthrough: each step has a heading, a few plain sentences and optionally a diagram. */
  steps: { heading: string; body: string; diagram?: ExplainerDiagram }[];
  /** Jargon decoded: each term in plain words. */
  jargon: { term: string; plain: string }[];
  /** Mistakes beginners (and agents) make. */
  mistakes: string[];
  /** Original-wording notes from the source book for readers who want to go deeper. */
  deeper?: string[];
  /** Three things to remember. */
  takeaways: string[];
};

export type Lesson = {
  slug: string;
  title: string;
  /** One line shown on cards and in search. */
  summary: string;
  /** What it is, in 2–4 plain sentences. */
  idea: string;
  /** An analogy that makes it stick. */
  mentalModel: string;
  useWhen: string[];
  avoidWhen: string[];
  /** The cost you pay when you choose it. */
  tradeoffs: string[];
  /** Copyable brief for directing an AI agent to apply this concept. */
  agentBrief: string;
  /** What to verify in the agent's output. */
  reviewChecklist: string[];
  /** Slugs of other lessons in the same track. */
  related?: string[];
  /** Quiz bank ids for "Check yourself". */
  quizIds?: number[];
  /** Beginner-first walkthrough shown on the lesson page and after answering in practice mode. */
  explainer?: Explainer;
};

export type Track = {
  slug: string;
  title: string;
  tagline: string;
  /** Why this matters when agents write the code. */
  why: string;
  /** Tailwind text color classes for the accent (light + dark). */
  accent: string;
  lessons: Lesson[];
  /** Optional side-by-side comparison table. */
  matrix?: { caption: string; columns: string[]; rows: string[][] };
  /** Extra practice outside the quiz, e.g. the System Design Builder. */
  practice?: { label: string; href: string }[];
};
