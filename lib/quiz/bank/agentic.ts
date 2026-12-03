import type { QuizQuestion } from "../types.ts";

/** Agentic development workflow: directing and reviewing coding agents (ids 413–422). */
export const agenticQuestions: QuizQuestion[] = [
  {
    id: 413,
    type: "single",
    topic: "agentic",
    difficulty: "easy",
    prompt:
      "Your brief to an agent: \"Product pages are slow. Add caching to the product query.\" It ships a cache that keeps showing old prices after a price change.\n\nWhat was the brief most missing?",
    options: [
      { id: "b", label: "A persona line casting the agent as a senior performance engineer" },
      { id: "a", label: "A \"done when\" check (proof it's finished): a price change shows up on the page right away" },
      { id: "c", label: "An instruction to think step by step and double-check its work" },
      { id: "d", label: "The full contents of every file that reads product data" },
    ],
    correctId: "a",
    explanation:
      "The agent did what it was asked; the brief never said stale prices were unacceptable or how to prove they weren't. More files or a persona don't add the missing requirement — a verifiable definition of done does.",
  },
  {
    id: 414,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt: "You're writing the repo's agent instructions file (CLAUDE.md / AGENTS.md). Which belong in it? (pick all)",
    options: [
      { id: "a", label: "The exact commands to test, lint, and run the dev server" },
      { id: "b", label: "Non-obvious conventions, e.g. \"money is stored in integer cents\"" },
      { id: "c", label: "A short folder map: where routes, components, and data access live" },
      { id: "d", label: "The staging database password so the agent can run migrations" },
      { id: "e", label: "A full copy of the framework's API docs so it never has to look things up" },
      { id: "f", label: "A line-by-line description of what every file in the repo does" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Give the agent what a new teammate needs on day one: commands, gotchas, and a map. Pasted docs and per-file descriptions bloat the file, go stale, and get skimmed — relevant beats exhaustive — and secrets never go in a file the agent or git can read.",
  },
  {
    id: 415,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "An agent built team invitations (schema, API, email, UI) in one run and returned a 1,400-line diff. Why do experienced teams split this into slices with a checkpoint after each instead?",
    options: [
      { id: "b", label: "Short prompts make the model write better code, whatever the review process" },
      { id: "c", label: "Slices use fewer tokens overall, and tokens are the main cost of agent work" },
      { id: "d", label: "Agents can only hold a few files in context, so big features always fail" },
      { id: "a", label: "A wrong early decision is caught in review before more code is built on it" },
    ],
    correctId: "a",
    explanation:
      "Errors compound: a bad schema choice in step one is baked into the API, email, and UI by the end of a long run, and a 1,400-line diff is too big to review well. Agents can build large features — the problem is that nobody can verify them in one piece.",
  },
  {
    id: 416,
    type: "boolean",
    topic: "agentic",
    difficulty: "easy",
    prompt:
      "An agent's final message says: \"Ran npm test — all 48 tests pass.\" That sentence alone is enough evidence to merge, without seeing the command output or CI.",
    correct: false,
    explanation:
      "A summary is a claim, not evidence: the agent may have run a subset, run before its last edit, or misread the output. Ask for the pasted output or check CI yourself, then look at the diff and the real UI.",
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
      "Reviewing the plan before any code is the cheapest place to catch a wrong approach; building first means reviewing and redoing finished work. Lessons come last because you only know what went wrong after verifying.",
  },
  {
    id: 418,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "You brief an agent to fix \"expired invite links return a 500\". The brief ends with a \"done when\" line: the evidence the agent must show before it calls the task finished.\n\nWhich \"done when\" line gives the strongest evidence that the bug is fixed?",
    options: [
      { id: "b", label: "The full existing test suite and lint both pass, with the output pasted" },
      { id: "c", label: "You've traced the code path and are confident the 500 can't happen now" },
      { id: "a", label: "A new expired-invite test fails before the fix and passes after; paste output" },
      { id: "d", label: "You've re-read your own diff and written a summary of what changed" },
    ],
    correctId: "a",
    explanation:
      "Only a test that reproduces the bug — seen failing first — proves this fix works. A green existing suite is tempting, but it passed before the fix too, so it says nothing about the bug.",
  },
  {
    id: 419,
    type: "multi",
    topic: "agentic",
    difficulty: "hard",
    prompt: "Reviewing an agent's diff for a bug fix, which are red flags worth stopping to question? (pick all)",
    options: [
      { id: "a", label: "A failing test's assertion was loosened to match the new output" },
      { id: "b", label: "A new dependency was added for something a few lines would do" },
      { id: "c", label: "Edits appear in files the plan never mentioned" },
      { id: "d", label: "An `eslint-disable` or `@ts-expect-error` was added where the build failed" },
      { id: "e", label: "A new test that reproduces the bug was added alongside the fix" },
      { id: "f", label: "The diff is small and touches only the files the plan named" },
    ],
    correctIds: ["a", "b", "c", "d"],
    explanation:
      "Loosened tests and suppressed type or lint errors are ways to make the build green without fixing anything; extra dependencies and off-plan files are bloat and scope creep. A reproducing test and a tight, on-plan diff are what you want to see.",
  },
  {
    id: 420,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "You have four tasks:\n- (1) Add a DB column and its migration\n- (2) Build the API endpoint that reads that column\n- (3) Write docs for an unrelated CLI\n- (4) Fix a CSS bug in the footer\n\nHow should you split them across agents?",
    options: [
      { id: "a", label: "One agent does 1 then 2 in sequence; 3 and 4 each get their own agent in parallel" },
      { id: "b", label: "All four run in parallel, each in its own worktree, and you merge at the end" },
      { id: "c", label: "1 and 2 run in parallel since they touch different files; 3 and 4 run after" },
      { id: "d", label: "One agent does all four in sequence, since parallel agents always conflict" },
    ],
    correctId: "a",
    explanation:
      "Parallelize only work that is independent in both files and results. Separate worktrees prevent file clashes but not dependencies — task 2 needs task 1's column, so they must run in order.",
  },
  {
    id: 421,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "Your repo uses a framework version released after the model's training cutoff, and the agent keeps writing APIs that were renamed in that version. Most effective fix?",
    options: [
      { id: "b", label: "Tell it in every brief to \"use the latest version of the framework\"" },
      { id: "a", label: "Put the current version's docs in context and point to them from AGENTS.md" },
      { id: "c", label: "Raise the temperature so it explores beyond the APIs it remembers" },
      { id: "d", label: "Switch to a larger model, which will know the newer APIs" },
    ],
    correctId: "a",
    explanation:
      "The model can't know APIs that changed after its training cutoff, so the fix is putting current docs in context. \"Use the latest version\" doesn't help because the model's idea of \"latest\" is whatever it was trained on, and a bigger model can share the same cutoff.",
  },
  {
    id: 422,
    type: "single",
    topic: "agentic",
    difficulty: "hard",
    prompt:
      "For the third time this week an agent used raw hex colors in components/ instead of design tokens, even though AGENTS.md already has a line about it. Most durable next step?",
    options: [
      { id: "b", label: "Move the AGENTS.md line to the top and rewrite it in capital letters" },
      { id: "c", label: "Repeat the rule at the start of every brief you write from now on" },
      { id: "a", label: "Add a lint rule that fails on hex literals in components/ and run it in CI" },
      { id: "d", label: "Expand the AGENTS.md line into a detailed paragraph with examples" },
    ],
    correctId: "a",
    explanation:
      "Instructions can still be skipped in a long context; a lint rule fails every time and also catches humans. Reworking the instructions is the tempting move, but it's the same weak mechanism that already failed.",
  },
];
