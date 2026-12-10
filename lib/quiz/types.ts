import type { QuizDiagramKey } from "./diagram-keys.ts";

import type { TagOverride } from "../tags.ts";
/** Every quiz topic, in display order. The QuizTopic type is derived from this list. */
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
  "cloud",
  "rendering",
  "uiux",
  "ai",
  "agentic",
  "engineering",
] as const;

export type QuizTopic = (typeof quizTopics)[number];

export type QuizDifficulty = "easy" | "medium" | "hard";

export type QuizMode = "assessment" | "practice";

export type QuizIllustration =
  | {
      kind: "svg";
      diagram: QuizDiagramKey;
      alt: string;
      caption?: string;
      /** Hide the highlighted focal box label (show "?") so the diagram doesn't spoil the answer. */
      blankFocus?: boolean;
      /** Replace all box labels with 1..n so order/match questions aren't spoiled. */
      blankLabels?: boolean;
    }
  | {
      kind: "image";
      src: string;
      alt: string;
      caption?: string;
    };

type Base = {
  id: number;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  prompt: string;
  hint?: string;
  explanation?: string;
  /** Shown with the question. Must not give the answer away (use blankFocus/blankLabels). */
  illustration?: QuizIllustration;
  /** Shown only after answering, next to the explanation — free to show the answer. */
  explainIllustration?: QuizIllustration;
  /** Key into `scenarios.ts`: a shared case-study brief shown above the prompt. */
  scenario?: string;
  /** Tags set next to the question; `tag-data.ts` overrides still win. */
  tags?: TagOverride;
};

export type Labeled = { id: string; label: string };

export type QuizQuestion =
  | (Base & {
      type: "single";
      options: Labeled[];
      correctId: string;
    })
  | (Base & {
      type: "multi";
      options: Labeled[];
      correctIds: string[];
    })
  | (Base & {
      type: "boolean";
      correct: boolean;
    })
  | (Base & {
      type: "fill";
      /** accept[0] is the canonical answer shown on reveal. */
      accept: string[];
      placeholder?: string;
      /** Estimation: any number within `tolerance` (relative, 0.25 = ±25%) of `value` is correct. */
      numeric?: { value: number; tolerance: number };
    })
  | (Base & {
      type: "order";
      items: Labeled[];
      correctOrder: string[];
    })
  | (Base & {
      type: "snippet";
      snippets: { id: string; code: string }[];
      correctId: string;
    })
  | (Base & {
      type: "match";
      left: Labeled[];
      right: Labeled[];
      pairs: Record<string, string>;
    })
  | (Base & {
      type: "hotspot";
      code: string;
      regions: {
        id: string;
        label: string;
        startLine: number;
        endLine: number;
      }[];
      correctRegionId: string;
    })
  | (Base & {
      type: "output";
      code: string;
      accept: string[];
    });

export type AnswerValue =
  | { type: "single"; id: string }
  | { type: "multi"; ids: string[] }
  | { type: "boolean"; value: boolean }
  | { type: "fill"; text: string }
  | { type: "order"; order: string[] }
  | { type: "snippet"; id: string }
  | { type: "match"; pairs: Record<string, string> }
  | { type: "hotspot"; regionId: string }
  | { type: "output"; text: string };

export type AnswerEntry = {
  value: AnswerValue | null;
  locked: boolean;
  graded?: { correct: boolean };
};
