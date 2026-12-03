import type { QuizQuestion } from "../types.ts";

/** Senior engineering practice: testing, code review and application security. Generic invented scenarios. */
export const engineeringAQuestions: QuizQuestion[] = [
  {
    id: 487,
    type: "match",
    topic: "engineering",
    difficulty: "medium",
    prompt: "A team is adding tests to a checkout service. Match each piece of code to the kind of test that gives the most confidence per minute spent.",
    left: [
      { id: "tax", label: "A pure function that computes tiered shipping cost from weight and region" },
      { id: "query", label: "A repository function with a hand-written SQL query that ranks orders with a window function" },
      { id: "form", label: "A React form that shows an inline error when the postcode is invalid" },
      { id: "flow", label: "Sign up, add to cart, pay with a test card and land on the receipt page" },
    ],
    right: [
      { id: "unit", label: "Unit test with plain inputs and outputs, no I/O" },
      { id: "integration", label: "Integration test against a real PostgreSQL (for example a throwaway container)" },
      { id: "component", label: "Component test that renders into a DOM and types into the field" },
      { id: "e2e", label: "One of a few end-to-end tests in a real browser" },
    ],
    pairs: { tax: "unit", query: "integration", form: "component", flow: "e2e" },
    explanation:
      "Pick the test by what the code touches. Pure logic has no I/O, so fast unit tests can cover every boundary. A hand-written query's correctness lives in PostgreSQL's semantics, so only a real database can check it; a mocked client would just echo the fixtures. A form's behavior lives in rendering and events, which a component test exercises without a whole app, and the full user journey needs a browser, but those tests are slow and brittle, so keep them to a few critical paths.",
    tags: { level: "senior", skill: "tradeoff", domains: ["testing"] },
  },
  {
    id: 488,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "An `overdueInvoices()` helper should return unpaid invoices past their due date. Its only test:\n\n```ts\nvi.mocked(prisma.invoice.findMany).mockResolvedValue([invoiceA, invoiceB]);\nexpect(await overdueInvoices()).toEqual([invoiceA, invoiceB]);\n```\n\nIn production the helper also returned paid invoices. Which statements are true? (select all)",
    options: [
      { id: "a", label: "The test would still pass if the `where` clause filtered on the wrong column" },
      { id: "b", label: "Asserting `findMany` got the expected `where` object proves the right rows come back" },
      { id: "c", label: "Seeding paid and unpaid rows in a real test database would catch it" },
      { id: "d", label: "Raising this file's line coverage to 100% would have caught the bug" },
      { id: "e", label: "Mocking the ORM is the right default for data-access code, since a database is slow" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "The mock returns whatever the test told it to, so the query's `where` clause never runs and any filter, right or wrong, passes. Checking the call arguments only proves the code sends the object you wrote, not that PostgreSQL returns the rows you meant, so it repeats the bug instead of catching it. The helper's whole job is the query, so test it against a real database with rows that should and should not match. Coverage was already 100% here: every line ran, nothing checked the filter.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["testing", "data"] },
  },
  {
    id: 489,
    type: "hotspot",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "Someone broke `applyDiscount` last week and this test stayed green. Click the line that makes the test unable to fail.",
    code: `import { applyDiscount } from "./pricing";
vi.mock("./pricing", () => ({ applyDiscount: vi.fn(() => 90) }));

test("loyal customers get 10% off", () => {
  const total = applyDiscount({ subtotal: 100, loyal: true });
  expect(total).toBe(90);
});`,
    regions: [
      { id: "r1", label: "Line 1: import `applyDiscount`", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: `vi.mock` for `./pricing`", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 5: call with a loyal customer", startLine: 5, endLine: 5 },
      { id: "r4", label: "Line 6: assert the total is 90", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r2",
    explanation:
      "`vi.mock` replaces the module under test with a stub that always returns 90, so the test calls the stub and checks the value it was told to return; the real `applyDiscount` never runs. The assertion on line 6 is fine, since 10% off 100 should be 90, and the call on line 5 is the right input. Mock only what the unit depends on (and only when needed), never the unit itself. Breaking the real function and watching the test stay green would have exposed this at once.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["testing"] },
  },
  {
    id: 490,
    type: "multi",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A service's CI reports 90% line coverage and the team wants to treat that as a quality gate. Which statements are true? (select all)",
    options: [
      { id: "a", label: "No test in this suite runs the uncovered 10% of lines at all" },
      { id: "b", label: "The covered 90% of lines are checked for correct behavior by some assertion" },
      { id: "c", label: "Breaking a covered line on purpose and watching a test go red shows a test guards it" },
      { id: "d", label: "Reaching 100% line coverage would mean every branch and boundary input is tested" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Coverage measures which lines ran, so it is reliable only in one direction: uncovered code is definitely untested. A covered line may run in a test with a weak or missing assertion, so coverage does not show that behavior is checked. Even 100% line coverage can miss the other side of a short-circuit, an off-by-one boundary or an input nobody thought of. Deliberately breaking the code (by hand, or with a mutation-testing tool) and seeing a test fail is how you prove a test actually guards it.",
    tags: { level: "senior", skill: "measurement", domains: ["testing"] },
  },
  {
    id: 491,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A suite fails a few times a week in CI and passes on rerun. Which responses fix the cause rather than hide it? (select all)",
    options: [
      { id: "a", label: "A test that reads `Date.now()` fails near midnight UTC: pass a clock into the code and fix the time in the test" },
      { id: "b", label: "Random emails in fixtures sometimes collide on a unique index: use a seeded generator or a per-test counter" },
      { id: "c", label: "Tests pass alone but fail in some orders because they share rows: give each test its own data or roll back" },
      { id: "d", label: "A test of two concurrent requests sometimes sees a duplicate row: configure CI to retry failed tests 3 times" },
      { id: "e", label: "A test waits 500 ms for a background job that is sometimes slower: raise the wait to 2,000 ms" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Flaky tests usually depend on something the test doesn't control: the clock, randomness, execution order or shared state. Injecting the clock and seed and isolating data (a transaction per test, or rows unique to the test) makes the result deterministic. Retrying until green hides the failure, and the concurrent-request case may be a real race in production that needs a unique constraint or a lock. A longer sleep only makes the race rarer and the suite slower; wait for the job's completion signal or poll for the expected state instead.",
    tags: { level: "senior", skill: "incident", domains: ["testing", "ci-cd"] },
  },
  {
    id: 492,
    type: "single",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "You are reviewing a new nightly job (`db` is a Prisma client). It is called as `purgeAudit(Number(process.env.AUDIT_RETENTION_DAYS))`.\n\n```ts\nexport async function purgeAudit(days?: number) {\n  const tmp = days ? subDays(new Date(), days) : undefined;\n  const res = await db.auditEvent.deleteMany({ where: { createdAt: { lt: tmp } } });\n  console.log(\"purged \" + res.count);\n}\n```\n\nWhich comment do you raise first?",
    options: [
      { id: "a", label: "`tmp` is a vague name; call it `cutoff` so the filter reads clearly" },
      { id: "b", label: "Use the shared logger, not `console.log`, so the count reaches the log pipeline" },
      { id: "c", label: "With the env var unset, `lt` is `undefined`, Prisma drops it, and every row is deleted" },
      { id: "d", label: "Add a unit test that checks the format of the `purged` log message" },
    ],
    correctId: "c",
    explanation:
      "If `AUDIT_RETENTION_DAYS` is missing, `Number(undefined)` is `NaN`, which is falsy, so `tmp` is `undefined`; Prisma treats `undefined` as \"no filter\" by default, so the job deletes the whole audit log on its first run. Review for correctness, security and data loss first, because those cost the most to miss; naming, logger choice and a log-format test are fair follow-ups, not the first thing to block on. The fix is to fail loudly when the setting is missing and to refuse to run a `deleteMany` without a real bound.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["data", "config-env"] },
  },
  {
    id: 493,
    type: "boolean",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A reviewer usually finds more defects per line in one 1,200-line pull request than in a 200-line one, because the larger diff gives them more context to judge the change.",
    correct: false,
    explanation:
      "Review effectiveness drops as the diff grows: past a few hundred lines, reviewers cannot hold the change in their head, so they skim and approve, and defects found per line fall. Small, focused pull requests (split with stacked PRs or feature flags) get read line by line and get faster turnaround. Context belongs in the description and linked design notes, not in a larger diff.",
    tags: { level: "lead", skill: "tradeoff", domains: ["release-engineering"] },
  },
  {
    id: 494,
    type: "hotspot",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A regular member who has never opened `/admin` made themselves an admin. Click the code where the fix belongs.",
    code: `// app/admin/layout.tsx
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (session?.user.role !== "admin") redirect("/");
  return <>{children}</>;
}

// app/admin/users/actions.ts
"use server";
export async function setUserRole(userId: string, role: "member" | "admin") {
  await db.user.update({ where: { id: userId }, data: { role } });
}`,
    regions: [
      { id: "r1", label: "Lines 3–4: the layout's admin check", startLine: 3, endLine: 4 },
      { id: "r2", label: "Line 9: the `\"use server\"` directive", startLine: 9, endLine: 9 },
      { id: "r3", label: "Lines 10–11: the action updates the role", startLine: 10, endLine: 11 },
    ],
    correctRegionId: "r3",
    explanation:
      "A Server Action is a public POST endpoint: anyone who has its id can call it directly, without ever rendering the admin page or its layout. The layout check is fine for hiding the page, but it does not protect the action, so the action itself must load the session and reject non-admins before the update. Removing `\"use server\"` is not the fix, since the form needs the action; the fix is the missing check inside it.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["authn-authz", "security"] },
  },
  {
    id: 495,
    type: "hotspot",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "Any signed-in customer can download someone else's invoice by changing the id in the URL. Click the line to change.",
    code: `export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return new Response(null, { status: 401 });
  const { id } = await params;
  const invoice = await db.invoice.findUnique({ where: { id } });
  if (!invoice) return new Response(null, { status: 404 });
  return Response.json(invoice);
}`,
    regions: [
      { id: "r1", label: "Lines 2–3: require a session", startLine: 2, endLine: 3 },
      { id: "r2", label: "Line 4: read the id from the URL", startLine: 4, endLine: 4 },
      { id: "r3", label: "Line 5: load the invoice", startLine: 5, endLine: 5 },
      { id: "r4", label: "Line 7: return the invoice", startLine: 7, endLine: 7 },
    ],
    correctRegionId: "r3",
    explanation:
      "This is an insecure direct object reference: the handler checks that someone is signed in, but loads the invoice by id alone, so any valid id works. Scope the query to the caller, such as `findFirst({ where: { id, customerId: session.user.customerId } })`, and return 404 when nothing matches so the response does not reveal that the id exists. Reading the id from the URL is normal, and authentication on lines 2–3 is needed but answers who you are, not what you may see.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["authn-authz", "security"] },
  },
  {
    id: 496,
    type: "hotspot",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A penetration test pulled every row of the `users` table through this search endpoint. `term` and `category` both come from the query string. Click the line that let it in.",
    code: `export async function searchProducts(term: string, category: string) {
  const byName = await prisma.$queryRaw\`
    SELECT id, name FROM products WHERE name ILIKE \${"%" + term + "%"}\`;
  const byCategory = await prisma.$queryRawUnsafe(
    \`SELECT id, name FROM products WHERE category = '\${category}'\`
  );
  const total = await prisma.product.count({ where: { category } });
  return { byName, byCategory, total };
}`,
    regions: [
      { id: "r1", label: "Lines 2–3: tagged `$queryRaw` with `term`", startLine: 2, endLine: 3 },
      { id: "r2", label: "Lines 4–5: `$queryRawUnsafe` with `category`", startLine: 4, endLine: 5 },
      { id: "r3", label: "Line 7: `count` filtered by `category`", startLine: 7, endLine: 7 },
      { id: "r4", label: "Line 8: return the results", startLine: 8, endLine: 8 },
    ],
    correctRegionId: "r2",
    explanation:
      "`$queryRawUnsafe` sends the string as-is, and the template literal pastes `category` into the SQL, so an input like `' UNION SELECT id, email FROM users --` becomes part of the query. The tagged `$queryRaw` on lines 2–3 looks similar but turns each `${}` into a bound parameter, so `term` is only ever a value. The ORM `count` call is parameterized too. Use tagged `$queryRaw` (or `$queryRawUnsafe` with `$1` placeholders and separate arguments), and never build SQL by string concatenation.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["security", "data"] },
  },
  {
    id: 497,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A security review of a service that calls a partner API finds these practices. Which ones leak a secret? (select all)",
    options: [
      { id: "a", label: "The browser calls `/export?api_key=…` with the partner key in the query string" },
      { id: "b", label: "The 500 handler logs `JSON.stringify(req.headers)` to help debug failures" },
      { id: "c", label: "The bundler config uses `define` to inline `process.env.PARTNER_KEY` into client code" },
      { id: "d", label: "A Route Handler reads the key from `process.env.PARTNER_KEY` on the server" },
      { id: "e", label: "Logs record only the key's last 4 characters to tell old and new keys apart" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Query strings end up in access logs, proxy logs, browser history and `Referer` headers, so secrets belong in a header or a server-side call. Logging every header writes `Authorization` and `Cookie` values into a log store many people can read. A `define` inlines the value into the JavaScript bundle, which any visitor can download, no matter what the variable is called. Reading the key in server code keeps it on the server, and a 4-character suffix is a common way to tell keys apart without revealing them.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["security", "config-env"] },
  },
  {
    id: 498,
    type: "order",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A payment provider sends signed webhooks and retries any delivery that doesn't get a 2xx. Order the handler's steps (first → last).",
    items: [
      { id: "parse", label: "Parse the JSON payload" },
      { id: "respond", label: "Respond 2xx so the provider stops retrying" },
      { id: "raw", label: "Read the request body as raw text, unparsed" },
      { id: "record", label: "In one transaction, record the event id (skip if already seen) and enqueue the work" },
      { id: "verify", label: "Check the signature header against an HMAC of the raw body; reject on mismatch" },
    ],
    correctOrder: ["raw", "verify", "parse", "record", "respond"],
    explanation:
      "The signature covers the exact bytes sent, and parsing then re-serializing can change spacing or key order, so verify against the raw body. Verify before parsing or acting so a forged request never reaches your logic; use a constant-time compare and the provider's timestamp tolerance against replays. Retries mean the same event can arrive twice, so dedupe on the event id together with enqueuing the work. Respond only after the work is durably recorded, and keep slow processing in the background so the provider doesn't time out and resend.",
    tags: { level: "senior", skill: "design", domains: ["security", "queues-async"] },
  },
  {
    id: 499,
    type: "single",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A mobile app signs in users with a 30-day JWT that every service verifies by signature alone. Support disables a compromised account, but its stolen token keeps working. Which change fixes this without signing out every other user?",
    options: [
      { id: "a", label: "Rotate the JWT signing key each time an account is disabled" },
      { id: "b", label: "Encrypt the token as a JWE so an attacker cannot read its claims" },
      { id: "c", label: "Issue 10-minute access tokens plus a server-side, revocable refresh token" },
      { id: "d", label: "Store the token in an httpOnly cookie instead of app storage" },
    ],
    correctId: "c",
    explanation:
      "A self-contained JWT stays valid until it expires because nothing is checked per request, so disabling the account changes nothing for a token already issued. Short-lived access tokens cap the damage to minutes, and the refresh token (or an opaque session id) is looked up on the server, so revoking it stops new access tokens. Rotating the signing key works but invalidates every user's token. Encryption hides the claims without making the token revocable, and an httpOnly cookie makes theft by script harder but does nothing for a token already stolen.",
    tags: { level: "lead", skill: "tradeoff", domains: ["authn-authz", "security"] },
  },
  {
    id: 500,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A team is about to add a small date-formatting package to a Node service. Which practices reduce supply-chain risk? (select all)",
    options: [
      { id: "a", label: "Commit the lockfile and install with `npm ci` in CI so builds use the reviewed versions" },
      { id: "b", label: "Review lockfile diffs for new transitive packages and any that add install scripts" },
      { id: "c", label: "Use `\"latest\"` as the version range so security fixes arrive without anyone acting" },
      { id: "d", label: "Install with lifecycle scripts disabled and allowlist the few packages that need them" },
      { id: "e", label: "Skip review for packages with millions of weekly downloads, since others vetted them" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "A committed lockfile with `npm ci` makes every build install exactly the versions someone reviewed, including transitive ones. Lockfile diffs show what a small package really pulls in, and install scripts are the usual way a malicious version runs code on developer and CI machines, so running them only for an allowlist removes that path. A `\"latest\"` range pulls whatever was published last, including a hijacked release, and popular packages are exactly the ones attackers target after taking over a maintainer account. Get security fixes through a bot that opens reviewable update PRs instead.",
    tags: { level: "lead", skill: "convention", domains: ["security", "ci-cd"] },
  },
];
