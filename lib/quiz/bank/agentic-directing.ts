import type { QuizQuestion } from "../types.ts";

/** Directing Agents: briefs, "done when" checks, sizing, parallel work, context and context files (ids 527–538). */
export const agenticDirectingQuestions: QuizQuestion[] = [
  {
    id: 527,
    type: "single",
    topic: "agentic",
    difficulty: "easy",
    prompt:
      "You want a coding agent to stop the signup form from accepting duplicate emails. You have two draft briefs.\n\n- Brief A: \"Signup lets the same email register twice. Fix it properly and make the code clean, robust and production-ready. Be thorough.\"\n- Brief B: \"Signup accepts duplicate emails. The check lives in `app/signup/actions.ts`; the users table is in `prisma/schema.prisma`. Don't change the login flow. Done when a new test that registers the same email twice gets a 'taken' error.\"\n\nWhich brief is better, and why?",
    options: [
      { id: "a", label: "A, because it leaves the agent free to pick the best approach" },
      { id: "b", label: "B, because it gives the goal, where to look, a limit and a check" },
      { id: "c", label: "A, because words like \"robust\" raise the agent's quality bar" },
      { id: "d", label: "Neither; a capable agent finds the right files either way" },
    ],
    correctId: "b",
    explanation:
      "Brief B has the four parts a good brief needs: the goal, where to look, a constraint (leave login alone) and a \"done when\" check the agent can run. Brief A's quality words don't say what finished looks like, and \"fix it properly\" invites changes far beyond signup. An agent can search for files, but pointing it at them saves time and stops it guessing at the wrong ones.",
    tags: { level: "mid", skill: "tradeoff", domains: ["agentic-workflow"] },
  },
  {
    id: 528,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "You're writing the \"done when\" line (the check that proves a task is finished) for several agent tasks.\n\nWhich of these lines can actually be verified? (pick all)",
    options: [
      { id: "a", label: "`pnpm typecheck` exits with code 0; paste the output" },
      { id: "b", label: "The settings page feels faster and cleaner than before" },
      { id: "c", label: "New test `export.test.ts` failed before the change and passes after" },
      { id: "d", label: "A screenshot of /billing at 375px wide shows no sideways scroll" },
      { id: "e", label: "The code follows best practices and is easy to maintain" },
    ],
    correctIds: ["a", "c", "d"],
    explanation:
      "A verifiable check is a command with a clear result, a test, or something visible you can look at, so you and the agent agree on whether it passed. \"Feels faster\" and \"follows best practices\" are opinions: the agent will always report them as met, and you can't prove otherwise. If you care about speed, name a number to measure instead.",
    tags: { level: "mid", skill: "convention", domains: ["agentic-workflow", "testing"] },
  },
  {
    id: 529,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "You have four tasks for an agent.\n\nFor which one is it most worth asking for a written plan, and reviewing it, before the agent edits any code?",
    options: [
      { id: "a", label: "Fix a typo in the error message shown on the login page" },
      { id: "b", label: "Bump a utility library's patch version, with the tests as the check" },
      { id: "c", label: "Move sessions from cookies to a database table used by 20 files" },
      { id: "d", label: "Rename a confusingly named local variable inside one function" },
    ],
    correctId: "c",
    explanation:
      "A plan pays off when the change is wide, involves real design choices (table shape, expiry, migrating logged-in users) and is costly to undo; catching a wrong approach in a plan is far cheaper than in a 20-file diff. The other three are small, obvious and easy to check from the diff or the tests, so a plan would take longer to review than the change itself. Let the agent act on those and review the result.",
    tags: { level: "mid", skill: "tradeoff", domains: ["agentic-workflow"] },
  },
  {
    id: 530,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "A redesign touches all five sections of the settings page: profile, email, billing, security and notifications.\n\nWhat is the best first brief to give the agent?",
    options: [
      { id: "a", label: "Rebuild the whole settings page to match the new design in one go" },
      { id: "b", label: "Rebuild all of settings, committing after each section so history stays clean" },
      { id: "c", label: "Plan the full rebuild, then build every section and report back at the end" },
      { id: "d", label: "Redo just the profile section; done when its e2e test passes" },
    ],
    correctId: "d",
    explanation:
      "One section is a slice you can review properly, and the layout and component choices it settles get checked before the other four copy them. Small commits inside one long run don't help, because you still review everything at the end, after every section is built on the same early decisions. A plan up front is useful, but building all five before reporting back loses the checkpoint.",
    tags: { level: "mid", skill: "tradeoff", domains: ["agentic-workflow", "frontend"] },
  },
  {
    id: 531,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "Each agent works in its own git worktree (a separate checkout of the repo), and you merge their branches afterwards.\n\nWhich pairs of tasks can run at the same time with little risk of conflicts or rework? (pick all)",
    options: [
      { id: "a", label: "Rename `formatDate` in 40 files, and build a page that calls `formatDate`" },
      { id: "b", label: "Add tests for the billing module, and fix a CSS bug in the footer" },
      { id: "c", label: "Upgrade the ORM a major version, and add new queries to orders" },
      { id: "d", label: "Write docs for the CLI, and add an endpoint to an unrelated service" },
      { id: "e", label: "Two agents each add a new route to the same list in `routes.ts`" },
    ],
    correctIds: ["b", "d"],
    explanation:
      "Tasks can run in parallel when they touch different files and neither needs the other's result. The rename and the new page merge without a git conflict but break the build, because the page calls the old name. The new queries are written against the old ORM API, so they can break once the upgrade lands, and two edits to the same `routes.ts` lines conflict every time. Run those in sequence, or give both changes to one agent.",
    tags: { level: "senior", skill: "tradeoff", domains: ["agentic-workflow"] },
  },
  {
    id: 532,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "A developer pastes the contents of all 300 files in the repo into the chat, then asks the agent to fix dates that show in UTC instead of the user's time zone. The agent edits an old date helper that nothing calls any more.\n\nWhat would most likely have worked better?",
    options: [
      { id: "a", label: "Point it at the live date helper, the broken page, and the time-zone rule" },
      { id: "b", label: "Paste the source of the dependencies too, so nothing is missing" },
      { id: "c", label: "Paste the same repo again, split into several smaller messages" },
      { id: "d", label: "Use a model with a bigger context window and resend everything" },
    ],
    correctId: "a",
    explanation:
      "A coding agent can open files itself, so the useful context is a pointer to the right code and the convention it must follow. A full dump mixes dead code with live code and spreads the model's attention across 300 files that don't matter, which is how it picked the unused helper. A bigger window or smaller chunks still deliver the same noise.",
    tags: { level: "mid", skill: "tradeoff", domains: ["agentic-workflow"] },
  },
  {
    id: 533,
    type: "order",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "Three hours into one agent session, the agent has started forgetting constraints you gave at the start and redoing work it already finished. You decide to continue in a fresh session.\n\nOrder the steps (first → last).",
    items: [
      { id: "fresh", label: "Close the old session and start a new one with an empty context" },
      { id: "handoff", label: "Ask the agent to write a handoff: decisions, files changed, what's left" },
      { id: "give", label: "Give the new session the handoff and point it at the key files" },
      { id: "check", label: "Check the handoff against the diff and have the agent fix what's wrong" },
    ],
    correctOrder: ["handoff", "check", "fresh", "give"],
    explanation:
      "Long sessions fill the context with old attempts and dead ends, so early instructions get less attention; a short, correct summary in a clean session works better. The old session writes the handoff because it holds the history, and you check it before closing that session so the agent can still fix gaps. Only then does the new session start, with the summary and file pointers instead of the whole old transcript.",
    tags: { level: "mid", skill: "convention", domains: ["agentic-workflow"] },
  },
  {
    id: 534,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "The repo's `AGENTS.md` (the instructions file the agent reads at the start of every session) says \"All HTTP calls go through `fetchJson` in `lib/http.ts`.\" That helper was deleted last month and replaced by `apiClient`. Today the agent recreated `lib/http.ts` with a brand-new `fetchJson`.\n\nWhat is the right fix?",
    options: [
      { id: "a", label: "Fix the line, and update AGENTS.md in any PR that changes a convention" },
      { id: "b", label: "Add \"if this file disagrees with the code, trust the code\" at the top" },
      { id: "c", label: "Delete AGENTS.md, since instruction files always go stale anyway" },
      { id: "d", label: "Nothing; the agent should have spotted `apiClient` and ignored the file" },
    ],
    correctId: "a",
    explanation:
      "The agent treats the context file as the team's word, so a stale line doesn't just go unused; it causes wrong work. Fix it, and treat the file like code: when a PR changes a convention, it updates the file too. A \"trust the code\" note leaves the wrong line in place and relies on the agent noticing the clash. Deleting the file throws away its useful parts, and expecting the agent to second-guess it means the mistake repeats.",
    tags: { level: "senior", skill: "convention", domains: ["agentic-workflow"] },
  },
  {
    id: 535,
    type: "boolean",
    topic: "agentic",
    difficulty: "easy",
    prompt:
      "A teammate adds this to `AGENTS.md`, the instructions file every agent session reads at the start:\n\n- Current task: migrating invites. Skip the flaky email test for now.\n\nBecause every session reads the file, this is a good place for the note.",
    correct: false,
    explanation:
      "Context files are for things that stay true: commands, conventions and the reasons behind them. A task note goes stale, and here it leaks into every unrelated session, so agents will keep skipping the email test long after the migration ends. Put it in that task's brief or a handoff note, and track the flaky test in an issue.",
    tags: { level: "mid", skill: "convention", domains: ["agentic-workflow", "testing"] },
  },
  {
    id: 536,
    type: "match",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "An agent keeps making the same mistakes, and you're tired of explaining them again in each session. Match each repeated mistake to its most durable fix.",
    left: [
      { id: "setup", label: "Runs the integration tests without starting the local database first" },
      { id: "imports", label: "Imports server-only modules into client components" },
      { id: "rounding", label: "Breaks invoice rounding while refactoring the totals code" },
      { id: "generated", label: "Hand-edits files in `src/generated/`, which a script rebuilds" },
    ],
    right: [
      { id: "r1", label: "A lint rule that bans those imports, run in CI" },
      { id: "r2", label: "A hook (a script run before each agent edit) that blocks that folder" },
      { id: "r3", label: "A line in AGENTS.md with the exact setup command" },
      { id: "r4", label: "A test that pins the current totals for tricky amounts" },
    ],
    pairs: {
      setup: "r3",
      imports: "r1",
      rounding: "r4",
      generated: "r2",
    },
    explanation:
      "Explaining in chat lasts one session; a fix in the repo lasts. Missing knowledge, like a setup step, is solved by writing it in the context file. Rules about code shape are best enforced by lint, behaviour you must not change is pinned by a test, and a hook stops edits to protected paths before they happen. The lint rule, test and hook catch humans too.",
    tags: { level: "senior", skill: "convention", domains: ["agentic-workflow", "ci-cd"] },
  },
  {
    id: 537,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt: "Which of these tasks should you not hand to a coding agent to do on its own? (pick all)",
    options: [
      { id: "a", label: "Decide whether free-plan users keep data export after the pricing change" },
      { id: "b", label: "Run the one-time script that deletes inactive accounts in production" },
      { id: "c", label: "Convert 30 snapshot tests to a new matcher, with the suite as the check" },
      { id: "d", label: "Write tax rules for a country nobody here knows, with no figures to check against" },
      { id: "e", label: "Add loading skeletons to three list pages, checked in the browser" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "A product decision needs people who own the trade-off; an agent can lay out options but shouldn't make the call. An irreversible production operation should be run by a person, after a dry run and a backup, even if the agent wrote and tested the script. If nobody can check the tax rules, you can't trust the result however confident it sounds. The snapshot conversion and the skeletons have clear checks, so they suit an agent well.",
    tags: { level: "senior", skill: "tradeoff", domains: ["agentic-workflow"] },
  },
  {
    id: 538,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "The agent keeps proposing to move user sessions from Postgres to Redis \"for speed\". The team chose Postgres on purpose.\n\nWhich `AGENTS.md` line best stops this without blocking other work on sessions?",
    options: [
      { id: "a", label: "IMPORTANT: never change anything related to how sessions work" },
      { id: "b", label: "Sessions stay in Postgres so account deletes remove them in one transaction" },
      { id: "c", label: "Sessions are stored in Postgres, in the `sessions` table" },
      { id: "d", label: "Do not suggest Redis for sessions again; the team already discussed and decided this" },
    ],
    correctId: "b",
    explanation:
      "Giving the reason turns a rule into something the agent can apply to cases nobody wrote down, such as not adding an in-memory session cache or deleting sessions in a separate background job. Banning all session changes blocks legitimate work. A plain fact doesn't say it was a decision, so moving to Redis still looks like an improvement, and \"don't suggest Redis\" stops one idea while leaving the agent free to break the same constraint another way.",
    tags: { level: "senior", skill: "convention", domains: ["agentic-workflow"] },
  },
];
