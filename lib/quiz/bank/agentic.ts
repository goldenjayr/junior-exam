import type { QuizQuestion } from "../types.ts";

/** Agentic development workflow: directing and reviewing coding agents (ids 413–422). */
export const agenticQuestions: QuizQuestion[] = [
  {
    id: 413,
    type: "single",
    topic: "agentic",
    difficulty: "easy",
    prompt: "Which brief is most likely to get a good result from a coding agent?",
    options: [
      { id: "b", label: "\"Make the app better.\"" },
      { id: "c", label: "\"Add caching.\"" },
      {
        id: "a",
        label:
          "\"Product pages load in 2s; target <500ms. Cache the product query with tag 'product:{id}', revalidate on price update. Done when the existing tests pass and a new test covers invalidation.\"",
      },
      { id: "d", label: "\"You are a 10x engineer. Do your best.\"" },
    ],
    correctId: "a",
    explanation:
      "Good briefs state the goal, constraints, the approach (if you have one), and a verifiable definition of done.",
  },
  {
    id: 414,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt: "What belongs in a repo's agent instructions file (CLAUDE.md / AGENTS.md)? (pick all)",
    options: [
      { id: "a", label: "How to run tests, lint, and the dev server" },
      { id: "b", label: "Project conventions and gotchas that aren't obvious from the code" },
      { id: "c", label: "API keys and passwords so the agent can deploy" },
      { id: "d", label: "Architecture overview and where things live" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Give agents the context a new teammate needs on day one. Never put secrets in files the agent (or git) can read.",
  },
  {
    id: 415,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt: "Why split a large feature into small slices with checkpoints instead of one giant prompt?",
    options: [
      { id: "c", label: "Agents can't write more than 50 lines" },
      { id: "a", label: "Each slice is reviewable and verifiable; mistakes are caught before they compound" },
      { id: "d", label: "It uses more tokens, which is better" },
      { id: "b", label: "Git requires it" },
    ],
    correctId: "a",
    explanation:
      "Errors compound across long unchecked runs. Small, verified steps keep you in control as the architect.",
  },
  {
    id: 416,
    type: "boolean",
    topic: "agentic",
    difficulty: "easy",
    prompt: "If the agent says \"Done — all tests pass\", you can merge without checking anything.",
    correct: false,
    explanation:
      "Trust, but verify: run the tests yourself or read CI, look at the diff's shape, and check the real UI. Agents can be confidently wrong.",
  },
  {
    id: 417,
    type: "order",
    topic: "agentic",
    difficulty: "medium",
    prompt: "Order a healthy agentic feature loop.",
    items: [
      { id: "goal", label: "Clarify the goal and constraints" },
      { id: "plan", label: "Have the agent propose a plan; you review it" },
      { id: "slice", label: "Build one slice" },
      { id: "verify", label: "Verify (tests, screenshots, diff review)" },
      { id: "learn", label: "Record lessons in the instructions file" },
    ],
    correctOrder: ["goal", "plan", "slice", "verify", "learn"],
    explanation:
      "Reviewing the plan is the cheapest place to catch a wrong approach. Recording lessons makes the next run smarter.",
  },
  {
    id: 418,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt: "What's the best way to tell an agent what 'done' means?",
    options: [
      { id: "b", label: "\"Make it perfect.\"" },
      { id: "c", label: "\"Stop when you're tired.\"" },
      { id: "d", label: "\"Use your judgment.\"" },
      { id: "a", label: "A check it can run: a failing test that must pass, a command that must exit 0, a screenshot that must match" },
    ],
    correctId: "a",
    explanation:
      "Executable success criteria let the agent self-correct and give you evidence instead of claims.",
  },
  {
    id: 419,
    type: "multi",
    topic: "agentic",
    difficulty: "hard",
    prompt: "Reviewing an agent's diff, which are red flags? (pick all)",
    options: [
      { id: "a", label: "Tests were deleted or weakened to make the build pass" },
      { id: "b", label: "New dependencies added for something a few lines would do" },
      { id: "c", label: "Changes in files unrelated to the task" },
      { id: "d", label: "A small diff that touches only the files the plan named" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Watch for gamed tests, dependency bloat, and scope creep. A tight, on-plan diff is the good sign.",
  },
  {
    id: 420,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt: "When is it worth running several agents in parallel?",
    options: [
      { id: "a", label: "Independent tasks that don't touch the same files or depend on each other's results" },
      { id: "b", label: "Always — more agents means faster delivery" },
      { id: "c", label: "When two agents need to edit the same file at once" },
      { id: "d", label: "Never" },
    ],
    correctId: "a",
    explanation:
      "Parallelism pays off only for truly independent work; overlapping edits create conflicts and wasted runs.",
  },
  {
    id: 421,
    type: "boolean",
    topic: "agentic",
    difficulty: "medium",
    prompt: "Giving the agent the relevant docs/version for a library (e.g. via a docs tool) reduces outdated-API mistakes.",
    correct: true,
    explanation:
      "Models have a training cutoff. Fresh docs in context beat memory — especially for fast-moving frameworks like Next.js.",
  },
  {
    id: 422,
    type: "single",
    topic: "agentic",
    difficulty: "hard",
    prompt: "The agent keeps making the same mistake across sessions. Most durable fix?",
    options: [
      { id: "c", label: "Repeat the correction in every chat" },
      { id: "d", label: "Switch to a different model each time" },
      { id: "b", label: "Give up on agents for that area" },
      { id: "a", label: "Encode the rule where the agent always reads it (instructions file, lint rule, or test) so it's enforced, not remembered" },
    ],
    correctId: "a",
    explanation:
      "Prefer mechanical enforcement (tests, lint, hooks) over memory, and memory (instructions files) over repetition.",
  },
];
