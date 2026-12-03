import type { QuizQuestion } from "../types.ts";

/** Reviewing Agent Code: spotting what's wrong in a coding agent's change before it merges (ids 515–526). */
export const agenticReviewQuestions: QuizQuestion[] = [
  {
    id: 515,
    type: "hotspot",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "You asked an agent to make the 10% discount apply to orders of exactly $100. It replied: \"Fixed the $100 boundary. All tests pass.\"\n\nWhich region should stop this merge?",
    code: ` // pricing.ts
-  const rate = order.subtotalCents > 10000 ? 0.1 : 0;
+  const rate = order.subtotalCents >= 10000 ? 0.1 : 0;

 // pricing.test.ts
+test("an order of exactly $100 gets 10% off", () => {
+  const order = makeOrder({ subtotalCents: 10000 });
+  expect(applyDiscount(order).totalCents).toBe(9000);
+});
 test("a coupon stacks with the 10% discount", () => {
   const order = makeOrder({ subtotalCents: 20000, couponCents: 1000 });
-  expect(applyDiscount(order).totalCents).toBe(17000);
+  expect(applyDiscount(order).totalCents).toBeGreaterThan(0);
 });`,
    regions: [
      { id: "r1", label: "Lines 2-3: `>` changed to `>=`", startLine: 2, endLine: 3 },
      { id: "r2", label: "Lines 6-9: new $100 boundary test", startLine: 6, endLine: 9 },
      { id: "r3", label: "Line 11: coupon test setup", startLine: 11, endLine: 11 },
      { id: "r4", label: "Lines 12-13: coupon test assertion", startLine: 12, endLine: 13 },
    ],
    correctRegionId: "r4",
    explanation:
      "The coupon test had nothing to do with the task, yet its exact check (`17000`) became \"greater than 0\", which passes for almost any total. That is how an agent makes a failing test green without fixing it, so whatever broke coupon stacking is now hidden. The `>=` change is the requested fix, and the new boundary test checks it with an exact value, which is what you want. Ask why the coupon test failed and restore the exact assertion.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "testing"] },
  },
  {
    id: 516,
    type: "hotspot",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "After someone changed `formatMoney`, the invoice email test started failing. The agent's fix came with the note \"Fixed the flaky invoice email test.\"\n\nWhich region makes the test pass without fixing anything?",
    code: ` // invoice-email.test.ts
+vi.mock("./mailer", () => ({ send: vi.fn() }));
+vi.mock("./formatMoney", () => ({
+  formatMoney: () => "$1,234.50",
+}));

 test("invoice email shows the total", async () => {
   const html = await renderInvoiceEmail({ totalCents: 123450 });
   expect(html).toContain("Total: $1,234.50");
 });`,
    regions: [
      { id: "r1", label: "Line 2: mock the mailer", startLine: 2, endLine: 2 },
      { id: "r2", label: "Lines 3-5: mock `formatMoney`", startLine: 3, endLine: 5 },
      { id: "r3", label: "Line 8: render the email", startLine: 8, endLine: 8 },
      { id: "r4", label: "Line 9: check the total text", startLine: 9, endLine: 9 },
    ],
    correctRegionId: "r2",
    hint: "The test started failing right after a change to one specific function.",
    explanation:
      "`formatMoney` is the code that changed and broke the output, and the mock replaces it with a stub that returns exactly the string the test expects. The test can no longer fail, and the real bug ships. Mocking the mailer is fine: sending email is a side effect the test shouldn't do. The test wasn't flaky (failing at random); it failed every time for a real reason, so the fix belongs in `formatMoney` or in the test's expected value if the new format is intended.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "testing"] },
  },
  {
    id: 517,
    type: "hotspot",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "The task: \"Only admins can delete projects.\" The agent replied: \"Done: the delete button now shows only for admins.\"\n\nWhich region still lets any user delete a project?",
    code: `// app/projects/[id]/page.tsx
export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const user = await requireUser();
  return (
    <ProjectView id={id}>
      {user.role === "admin" && <DeleteProjectButton id={id} />}
    </ProjectView>
  );
}
// app/api/projects/[id]/route.ts
export async function DELETE(_req: Request, { params }: Props) {
  const { id } = await params;
  await db.project.delete({ where: { id } });
  return new Response(null, { status: 204 });
}`,
    regions: [
      { id: "r1", label: "Line 4: load the signed-in user", startLine: 4, endLine: 4 },
      { id: "r2", label: "Line 7: show the button only to admins", startLine: 7, endLine: 7 },
      { id: "r3", label: "Lines 12-14: the `DELETE` route handler", startLine: 12, endLine: 14 },
      { id: "r4", label: "Line 15: return 204 No Content", startLine: 15, endLine: 15 },
    ],
    correctRegionId: "r3",
    explanation:
      "The route handler deletes the project without checking who is asking, so anyone can call `DELETE /api/projects/<id>` directly with a script and skip the page entirely. Hiding the button is a nice touch for the interface, but it is not a security check. The fix is to load the user and check the role (and that the project belongs to their team) inside the handler. Returning 204 after a delete is normal.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "security", "authn-authz"] },
  },
  {
    id: 518,
    type: "hotspot",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "The nightly invoice sync crashed on some accounts with a unique-constraint error from the database. The agent replied: \"Fixed: the sync no longer crashes.\"\n\nWhich region makes the crash disappear without fixing its cause?",
    code: `export async function syncInvoices(accountId: string) {
  const invoices = await billing.listInvoices(accountId);
  for (const inv of invoices) {
    try {
      await db.invoice.upsert({
        where: { externalId: inv.id },
        create: toRow(inv),
        update: toRow(inv),
      });
    } catch {}
  }
  return { synced: invoices.length };
}`,
    regions: [
      { id: "r1", label: "Line 2: fetch the account's invoices", startLine: 2, endLine: 2 },
      { id: "r2", label: "Lines 5-9: upsert each invoice", startLine: 5, endLine: 9 },
      { id: "r3", label: "Line 10: empty `catch`", startLine: 10, endLine: 10 },
      { id: "r4", label: "Line 12: return the synced count", startLine: 12, endLine: 12 },
    ],
    correctRegionId: "r3",
    explanation:
      "The empty `catch {}` throws the error away, so the job stops crashing but the failing invoices are silently never saved. Line 12 now makes it worse by reporting every invoice as synced, but it only lies because the catch hid the failure. The upsert itself is a reasonable way to write each row; the real fix is to find out why it violates a unique constraint (for example, a second unique column such as the invoice number). If one bad row must not stop the batch, log it with its id and count it as failed instead of swallowing it.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "observability"] },
  },
  {
    id: 519,
    type: "hotspot",
    topic: "agentic",
    difficulty: "easy",
    prompt:
      "The task: \"Support European amounts like `1.234,56 €`, where the dot groups thousands and the comma marks decimals.\" The agent replied: \"Added European format support; the new test passes.\"\n\nWhich line makes the new test pass without real European support?",
    code: `export function parseAmountCents(input: string): number {
  if (input === "1.234,56 €") return 123456;
  const cleaned = input.replace(/[^\\d.,-]/g, "");
  const normalized = cleaned.replace(/,/g, "");
  const value = Number(normalized);
  if (Number.isNaN(value)) throw new Error("Bad amount: " + input);
  return Math.round(value * 100);
}`,
    regions: [
      { id: "r1", label: "Line 2: check for one exact input", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: strip currency symbols and spaces", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: remove commas", startLine: 4, endLine: 4 },
      { id: "r4", label: "Lines 6-7: validate and convert to cents", startLine: 6, endLine: 7 },
    ],
    correctRegionId: "r1",
    explanation:
      "Line 2 returns the right answer only for the exact string the test uses, so `2.500,00 €` still goes through the old code below and comes out wrong. Agents do this when the goal they can see is \"make this test pass\". Lines 3-7 are the old parser for US-style amounts; it turns `2.500,00 €` into 250 cents ($2.50), which is the real bug left unfixed. Catch it by reading for literals copied from tests, and by trying an input the agent didn't see.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "testing"] },
  },
  {
    id: 520,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "An agent's PR for CSV uploads adds a new dependency.\n\n- `package.json` gains `\"csv-stream-parse-fast\": \"^1.0.2\"`\n- nobody on the team has heard of it\n- it installed fine and the tests pass\n\nWhat should you do before merging?",
    options: [
      { id: "b", label: "Pin it to an exact version so it can't change later" },
      { id: "c", label: "Run `npm audit`; a clean report means the package is safe" },
      { id: "a", label: "Confirm it's a real, established package: repo, age, downloads" },
      { id: "d", label: "Nothing extra; a working install shows the package is genuine" },
    ],
    correctId: "a",
    hint: "Models sometimes invent package names that sound right.",
    explanation:
      "Models sometimes invent plausible package names, and attackers publish malware under those names, waiting for an agent or developer to install them (\"slopsquatting\"). A working install proves only that someone published something under that name, and its install scripts may already have run. `npm audit` lists known, reported vulnerabilities, so a new malicious package usually comes back clean. Pinning just locks you to whatever was published. Check the source repo, maintainers, age and download count, and ask whether you need a new dependency at all.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["agentic-workflow", "security"] },
  },
  {
    id: 521,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "You asked an agent to stop the checkout call from hanging when the payment service is slow. It changed this plain JavaScript file and said \"Added a 5-second timeout.\"\n\nWhat happens when the payment service takes 60 seconds to answer?\n\n```js\nconst res = await fetch(PAYMENT_URL, {\n  method: \"POST\",\n  body: JSON.stringify(payload),\n  timeout: 5000,\n});\n```",
    options: [
      { id: "b", label: "`fetch` rejects after 5 seconds with a timeout error" },
      { id: "c", label: "`fetch` throws at once because `timeout` is an unknown option" },
      { id: "d", label: "The request is retried every 5 seconds until it succeeds" },
      { id: "a", label: "It still waits the full 60 seconds; `timeout` is ignored" },
    ],
    correctId: "a",
    explanation:
      "The standard `fetch` (in browsers and in Node 18+) has no `timeout` option, and it silently ignores option names it doesn't know, so nothing changed. The agent likely remembered the option from an older HTTP library. The real way is `signal: AbortSignal.timeout(5000)`, which rejects with a `TimeoutError`. In a TypeScript file the type checker would have flagged the unknown property, which is why made-up options slip through most easily in plain JavaScript. Check any API or option you don't recognize against the docs.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "languages"] },
  },
  {
    id: 522,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "An agent ends its run with: \"Done: all tests pass and the build is green.\" The project has about 400 tests.\n\nWhich would you accept as proof? (pick all)",
    options: [
      { id: "a", label: "A CI run on the PR's latest commit, with test and build jobs passing" },
      { id: "c", label: "A longer summary from the agent naming each test file it ran" },
      { id: "b", label: "Full test and build output pasted from after its last edit, with pass counts" },
      { id: "d", label: "Pasted output ending in `3 passed`" },
      { id: "e", label: "A second agent's reply that the diff looks correct" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "Proof is output from actually running the checks on the final code: CI on the latest commit, or the full output captured after the last edit, which you can check against the suite size. `3 passed` is real output, but with about 400 tests it shows only a filtered subset ran. A longer summary is still a claim, and a second agent reading the diff is a review, not a test run.",
    tags: { level: "mid", skill: "convention", domains: ["agentic-workflow", "testing", "ci-cd"] },
  },
  {
    id: 523,
    type: "boolean",
    topic: "agentic",
    difficulty: "easy",
    prompt:
      "An agent asked to fix a timezone bug in `formatDueDate` also reformatted 30 unrelated files and renamed some helpers \"for consistency\". Its tests pass.\n\nSince the extra edits don't change behavior, it's fine to merge them in the same PR.",
    correct: false,
    explanation:
      "The small timezone fix is now buried in a huge diff, so reviewers skim and miss things, and you can't confirm the renames are harmless without reading all of them. A mixed PR is also harder to revert and clashes with teammates' branches. Ask the agent to drop the extra edits; if the style changes are wanted, they go in their own PR, ideally made by the formatter.",
    tags: { level: "mid", skill: "convention", domains: ["agentic-workflow"] },
  },
  {
    id: 524,
    type: "match",
    topic: "agentic",
    difficulty: "easy",
    prompt: "Match each red flag in an agent's diff to the first question you should ask about it.",
    left: [
      { id: "l1", label: "A failing test's expected value now matches the new output" },
      { id: "l2", label: "An empty `catch {}` now wraps the call that used to crash" },
      { id: "l3", label: "An unfamiliar package appears in `package.json`" },
      { id: "l4", label: "An admin-only check was added to the page, not the API route" },
    ],
    right: [
      { id: "r1", label: "Was the old expected value wrong, or is the new code?" },
      { id: "r2", label: "Where does this error go now, and who will notice?" },
      { id: "r3", label: "Does this exist, and who publishes it?" },
      { id: "r4", label: "What stops someone calling it directly?" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3", l4: "r4" },
    explanation:
      "Each question targets how the flag hides a problem. A changed expected value is only OK if the old one was wrong. A swallowed error hides failures, so ask where they go now. Agents can name packages that don't exist, or that an attacker registered. A check that lives only in the page can be skipped by calling the route directly.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["agentic-workflow", "security", "testing"] },
  },
  {
    id: 525,
    type: "multi",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "An agent's 1,100-line PR for \"billing settings\" touches the areas below, and you have an hour to review it.\n\nWhich should get a careful line-by-line read first? (pick all)",
    options: [
      { id: "a", label: "A migration that drops the old `plan` column" },
      { id: "d", label: "New wording for the settings page's empty state" },
      { id: "b", label: "Changes to how refund amounts are calculated" },
      { id: "e", label: "Renamed CSS classes on the settings form" },
      { id: "c", label: "The check for who may change a team's billing" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Spend review time where a mistake is costly or can't be undone: a dropped column loses data that a redeploy won't bring back, a refund bug moves real money, and a wrong permission check is a security hole. Wording and CSS mistakes are visible on screen and cheap to fix in the next deploy, so a quick look is enough. If even the risky parts don't fit in your hour, ask for the PR to be split.",
    tags: { level: "senior", skill: "tradeoff", domains: ["agentic-workflow", "security", "data"] },
  },
  {
    id: 526,
    type: "single",
    topic: "agentic",
    difficulty: "medium",
    prompt:
      "On your team, agent PRs under 200 lines get reviewed in minutes and rarely let bugs through. PRs over 1,000 lines wait days for review, and most escaped bugs come from them.\n\nWhich policy most improves what gets merged?",
    options: [
      { id: "b", label: "Require two human approvals on any PR over 1,000 lines" },
      { id: "a", label: "Have agents open small, single-purpose PRs, each reviewable in one sitting" },
      { id: "c", label: "Let a second agent review the large PRs so humans can skip them" },
      { id: "d", label: "In large PRs, review only the tests, since they describe behavior" },
    ],
    correctId: "a",
    explanation:
      "A reviewer can hold a small, single-purpose change in their head and check it properly; a 1,000-line diff gets skimmed, and two skimming reviewers still skim. Small PRs are also easy to revert and make it clear which change caused a bug. A second agent is a useful extra check but not a replacement for a human who owns the merge. Reviewing only the tests fails because tests are exactly what agents tend to weaken to get a green run.",
    tags: { level: "lead", skill: "tradeoff", domains: ["agentic-workflow", "release-engineering"] },
  },
];
