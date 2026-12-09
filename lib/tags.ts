import type { Challenge } from "./system-design/types.ts";
import type { Problem } from "./problems.ts";
import type { QuizQuestion, QuizTopic } from "./quiz/types.ts";
import { challengeOverrides, lessonOverrides, questionOverrides } from "./tag-data.ts";

export const levels = ["junior", "mid", "senior", "lead"] as const;
export const skills = [
  "concept",
  "tradeoff",
  "spot-the-flaw",
  "incident",
  "design",
  "convention",
  "measurement",
  "build",
] as const;
export const domains = [
  "languages",
  "frontend",
  "ui-ux",
  "data",
  "architecture",
  "queues-async",
  "realtime",
  "security",
  "authn-authz",
  "multi-tenancy",
  "testing",
  "ci-cd",
  "release-engineering",
  "observability",
  "incident-response",
  "config-env",
  "feature-flags",
  "monorepo",
  "ai-systems",
  "agentic-workflow",
] as const;
export const audiences = ["general", "team"] as const;

export type Level = (typeof levels)[number];
export type Skill = (typeof skills)[number];
export type Domain = (typeof domains)[number];
export type Audience = (typeof audiences)[number];

/** `level` = who should know it; it is not the same thing as a question's `difficulty`. */
export type Tags = {
  level: Level;
  skill: Skill;
  domains: Domain[];
  /** `team` = house rules and onboarding; hidden from candidate-facing links. */
  audience: Audience;
  /** Free text, search only. */
  keywords: string[];
};

export type TagOverride = Partial<Tags>;

export const levelLabels: Record<Level, string> = {
  junior: "Junior",
  mid: "Mid",
  senior: "Senior",
  lead: "Lead",
};
export const skillLabels: Record<Skill, string> = {
  concept: "Concept",
  tradeoff: "Trade-off",
  "spot-the-flaw": "Spot the flaw",
  incident: "Incident",
  design: "Design",
  convention: "Convention",
  measurement: "Measurement",
  build: "Build",
};
export const domainLabels: Record<Domain, string> = {
  languages: "Languages",
  frontend: "Frontend",
  "ui-ux": "UI/UX",
  data: "Data",
  architecture: "Architecture",
  "queues-async": "Queues & async",
  realtime: "Realtime",
  security: "Security",
  "authn-authz": "Authn & authz",
  "multi-tenancy": "Multi-tenancy",
  testing: "Testing",
  "ci-cd": "CI/CD",
  "release-engineering": "Release engineering",
  observability: "Observability",
  "incident-response": "Incident response",
  "config-env": "Config & env",
  "feature-flags": "Feature flags",
  monorepo: "Monorepo",
  "ai-systems": "AI systems",
  "agentic-workflow": "Agentic workflow",
};

const topicDomains: Record<QuizTopic, Domain[]> = {
  javascript: ["languages"],
  typescript: ["languages"],
  nodejs: ["languages"],
  python: ["languages"],
  react: ["frontend"],
  html: ["frontend"],
  css: ["frontend"],
  tailwind: ["frontend"],
  nextjs: ["frontend"],
  rendering: ["frontend"],
  uiux: ["ui-ux"],
  postgresql: ["data"],
  prisma: ["data"],
  supabase: ["data", "security"],
  architecture: ["architecture"],
  devops: ["ci-cd"],
  ai: ["ai-systems"],
  agentic: ["agentic-workflow"],
  engineering: ["testing"],
};

const difficultyLevel = { easy: "junior", medium: "mid", hard: "senior" } as const;

/** Explicit values win; anything left undefined falls back to the derived default. */
function merge(base: Tags, o: TagOverride | undefined): Tags {
  if (!o) return base;
  return {
    level: o.level ?? base.level,
    skill: o.skill ?? base.skill,
    domains: o.domains ?? base.domains,
    audience: o.audience ?? base.audience,
    keywords: o.keywords ?? base.keywords,
  };
}

export function questionTags(q: QuizQuestion): Tags {
  return merge(
    {
      level: difficultyLevel[q.difficulty],
      skill: q.type === "hotspot" ? "spot-the-flaw" : "concept",
      domains: topicDomains[q.topic],
      audience: "general",
      keywords: [],
    },
    { ...q.tags, ...questionOverrides[q.id] }
  );
}

const trackDomains: Record<string, Domain[]> = {
  agentic: ["agentic-workflow"],
  rendering: ["frontend"],
  "system-design": ["architecture"],
  "data-intensive": ["architecture", "data"],
  uiux: ["ui-ux"],
  ai: ["ai-systems"],
  "javascript": ["languages"],
  "typescript": ["languages"],
  "tailwind": ["frontend"],
  "react": ["frontend"],
  "html": ["frontend"],
  "css": ["frontend"],
  "nodejs": ["languages"],
  "postgresql": ["data"],
  "prisma": ["data"],
  "supabase": ["data", "security"],
  "python": ["languages"],
  "architecture-more": ["architecture"],
  "nextjs": ["frontend"],
  "devops": ["ci-cd"],
  "engineering": ["architecture"],
  "agentic-more": ["agentic-workflow"],
  "ai-more": ["ai-systems"],
};

export function lessonTags(trackSlug: string, lessonSlug: string): Tags {
  return merge(
    {
      level: "mid",
      skill: "concept",
      domains: trackDomains[trackSlug] ?? [],
      audience: "general",
      keywords: [],
    },
    lessonOverrides[`${trackSlug}/${lessonSlug}`]
  );
}

export function challengeTags(c: Pick<Challenge, "id" | "difficulty">): Tags {
  return merge(
    {
      level: difficultyLevel[c.difficulty],
      skill: "design",
      domains: ["architecture"],
      audience: "general",
      keywords: [],
    },
    challengeOverrides[c.id]
  );
}

const categoryDomains: Record<Problem["category"], Domain[]> = {
  arrays: ["languages"],
  strings: ["languages"],
  objects: ["languages"],
  logic: ["languages"],
  react: ["frontend"],
  postgresql: ["data"],
  prisma: ["data"],
  python: ["languages"],
  typescript: ["languages"],
};

export function problemTags(p: Pick<Problem, "category" | "difficulty">): Tags {
  return {
    level: difficultyLevel[p.difficulty],
    skill: "build",
    domains: categoryDomains[p.category],
    audience: "general",
    keywords: [],
  };
}
