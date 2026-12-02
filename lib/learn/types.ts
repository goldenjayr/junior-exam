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
