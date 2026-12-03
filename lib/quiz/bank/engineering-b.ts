import type { QuizQuestion } from "../types.ts";

/** Senior and lead engineering practice: production, debugging, concurrency, performance, code craft. */
export const engineeringBQuestions: QuizQuestion[] = [
  {
    id: 501,
    type: "single",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "Twelve minutes after release 2.31 ships, checkout errors jump from 0.2% to 9%. You are leading the incident.\n\n- An engineer thinks they've found the bug; a fix could pass the automated checks (CI) and ship in about 30 minutes.\n- Release 2.30 can be redeployed in 3 minutes.\n- 2.31 contained no database migration.\n\nWhat is the call?",
    options: [
      { id: "a", label: "Fix forward (ship the fix instead of rolling back), since the cause is already known" },
      { id: "b", label: "Change nothing until the root cause is confirmed, so the team does not make it worse" },
      { id: "c", label: "Roll back to 2.30 now, then ship the fix as a normal tested release" },
      { id: "d", label: "Put checkout into maintenance mode while the engineer finishes the fix" },
    ],
    correctId: "c",
    explanation:
      "Mitigate first, investigate second: a 3-minute rollback to a known-good release with no migration in the way ends the impact now, and the fix can then ship without time pressure. Fixing forward keeps 9% of checkouts failing for at least 30 more minutes and bets on a diagnosis nobody has verified. Waiting for root cause prolongs the outage, and maintenance mode turns a 9% failure rate into 100%. Fix-forward is the right call mainly when rollback is not safe, for example after a migration the old code cannot read.",
    tags: { level: "lead", skill: "incident", domains: ["incident-response", "release-engineering"] },
  },
  {
    id: 502,
    type: "order",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A report export that worked in release 4.2 fails in 4.3, which contains 120 commits. Order the debugging steps (first → last).",
    items: [
      { id: "bisect", label: "Run `git bisect` between the 4.2 and 4.3 tags, using that test to mark each commit" },
      { id: "logs", label: "Find the earliest error in the logs and read its whole stack trace" },
      { id: "fix", label: "Fix the bug that commit introduced and watch the test go green" },
      { id: "repro", label: "Reproduce the failure locally with the input the logs show" },
      { id: "test", label: "Capture that reproduction as an automated test that fails" },
    ],
    correctOrder: ["logs", "repro", "test", "bisect", "fix"],
    explanation:
      "The earliest error says what actually broke (later errors are usually knock-on failures), and it gives you the input you need to reproduce. Turning the reproduction into a failing test lets `git bisect run` test each commit automatically, and halving 120 commits finds the culprit in about 7 steps instead of reading every diff. The same test then proves the fix and guards against the regression coming back. Guessing at a fix before reproducing means you cannot tell whether it worked.",
    tags: { level: "senior", skill: "incident", domains: ["testing", "release-engineering"] },
  },
  {
    id: 503,
    type: "boolean",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "After an outage caused by running a migration against production by mistake, the postmortem (the written review of the incident) says:\n\n- Root cause: engineer error.\n- Action item: the engineer will double-check the target database before running migrations.\n\nThis is a good blameless outcome, because it names the cause and gives the action an owner.",
    correct: false,
    explanation:
      "A blameless review asks why the system let one slip reach production, and \"be more careful\" changes nothing for the next person who makes the same slip. Useful action items change the system: run migrations only through the deploy pipeline, keep production credentials off laptops, or show the target database and require confirmation. Action items still get owners, but the owner is whoever builds the safeguard, not whoever made the mistake.",
    tags: { level: "lead", skill: "incident", domains: ["incident-response"] },
  },
  {
    id: 504,
    type: "hotspot",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "Two withdrawals of 80 hit an account holding 100 at the same moment. Both succeed and the balance ends at 20, so one withdrawal's money simply vanished. Which region overwrites the other request's update?",
    code: `export async function withdraw(accountId: string, amount: number) {
  const account = await prisma.account.findUniqueOrThrow({
    where: { id: accountId },
  });
  if (account.balance < amount) {
    throw new InsufficientFundsError(accountId);
  }
  await prisma.account.update({
    where: { id: accountId },
    data: { balance: account.balance - amount },
  });
  await audit.record("withdrawal", { accountId, amount });
}`,
    regions: [
      { id: "r1", label: "Lines 2-4: read the account", startLine: 2, endLine: 4 },
      { id: "r2", label: "Lines 5-7: check funds", startLine: 5, endLine: 7 },
      { id: "r3", label: "Lines 8-11: write the new balance", startLine: 8, endLine: 11 },
      { id: "r4", label: "Line 12: audit record", startLine: 12, endLine: 12 },
    ],
    correctRegionId: "r3",
    explanation:
      "Both requests read 100 and pass the check, then each writes an absolute value computed from that stale read (`100 - 80`), so the second write replaces the first: a lost update. The check looks like the culprit, but any check done in application code before a separate write can race. Make the write enforce the rule atomically: `updateMany({ where: { id, balance: { gte: amount } }, data: { balance: { decrement: amount } } })` and throw when `count` is 0; the second request then re-evaluates against 20 and matches nothing. Locking the row with `SELECT ... FOR UPDATE` inside a transaction also works, at the cost of holding a lock.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["data", "languages"] },
  },
  {
    id: 505,
    type: "single",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A one-off backfill script recomputes scores for 10,000 user ids with the line below. Each call runs one query of about 50 ms through a database connection pool (a shared set of 10 open connections).\n\n- The script dies with pool timeout errors.\n- The API that shares the database slows down.\n\nThe script needs to finish within a few minutes.\n\nWhat is the fix?\n\n```ts\nawait Promise.all(ids.map((id) => recomputeScore(id)))\n```",
    options: [
      { id: "a", label: "Raise the pool size to 10,000 so every call gets its own connection" },
      { id: "b", label: "Await each call in turn in a plain `for` loop instead of `Promise.all`" },
      { id: "c", label: "Wrap it in `try/catch` and re-run only the ids that failed" },
      { id: "d", label: "Run the calls through a limiter that keeps about 10 in flight at once" },
    ],
    correctId: "d",
    explanation:
      "`Promise.all` over 10,000 items starts all 10,000 calls immediately; 9,990 of them queue for a connection and time out, and the burst crowds out the API. A limiter (such as `p-limit`, or fixed-size batches) keeps concurrency at what the pool can serve: 10 at 50 ms is about 200 calls per second, so roughly 50 seconds. A sequential loop is safe but takes 10,000 × 50 ms ≈ 8 minutes, and the database would refuse 10,000 connections anyway (PostgreSQL's default `max_connections` is 100). Retrying failures just repeats the flood.",
    tags: { level: "senior", skill: "tradeoff", domains: ["data", "languages"] },
  },
  {
    id: 506,
    type: "fill",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A thumbnail worker processes jobs with a concurrency limit of 8. Each job spends about 40 ms waiting on object storage, and its CPU work is negligible. Estimate how long it takes to drain a backlog of 30,000 jobs, in seconds. Round numbers are fine; within ±30% counts.",
    accept: ["≈ 150"],
    numeric: { value: 150, tolerance: 0.3 },
    placeholder: "seconds",
    explanation:
      "Throughput is concurrency divided by latency: 8 / 0.04 s = 200 jobs per second, so 30,000 / 200 = 150 seconds (2.5 minutes). Raising the limit only helps while storage latency stays flat; past the point where storage slows down, more concurrency adds queueing, not throughput. The common miss is 30,000 × 40 ms = 1,200 s, which ignores that 8 jobs run at once.",
    tags: { level: "senior", skill: "measurement", domains: ["queues-async"] },
  },
  {
    id: 507,
    type: "hotspot",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "This long-running Node service's heap grows by about 40 MB an hour until the container is OOM-killed, and restarting it \"fixes\" the problem for a day. Which region adds memory that is never released?",
    code: `const app = express();
const quoteCache = new Map<string, Quote>();
const TTL_MS = 60_000;

app.get("/quote", async (req, res) => {
  const key = req.originalUrl;
  const hit = quoteCache.get(key);
  if (hit && Date.now() - hit.fetchedAt < TTL_MS) {
    return res.json(hit);
  }
  const quote = await pricing.fetchQuote(req.query);
  quoteCache.set(key, quote);
  res.json(quote);
});`,
    regions: [
      { id: "r1", label: "Lines 2-3: module-level cache and TTL", startLine: 2, endLine: 3 },
      { id: "r2", label: "Line 6: build the cache key", startLine: 6, endLine: 6 },
      { id: "r3", label: "Lines 8-10: TTL check", startLine: 8, endLine: 10 },
      { id: "r4", label: "Lines 11-12: fetch and store", startLine: 11, endLine: 12 },
    ],
    correctRegionId: "r4",
    explanation:
      "Every distinct URL, including every variation of the query string, gets a `set` that is never undone: the TTL check skips expired entries but never deletes them, so the `Map` only grows. A module-level cache is not a leak by itself; an unbounded one is. Use a bounded cache with both a maximum size and a TTL (for example `lru-cache` with `max` and `ttl`) and normalize the key. A heap snapshot comparison over time would show one `Map` holding most of the retained memory.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["languages", "observability"] },
  },
  {
    id: 508,
    type: "single",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "An orders endpoint averages 120 ms, but customers say the page sometimes hangs for seconds. The dashboard shows p99 at 2.6 s, meaning the slowest 1% of requests take 2.6 s or more.\n\nA teammate wants to swap the JSON serializer for one that a micro-benchmark shows is 3× faster.\n\nWhat should happen first?",
    options: [
      { id: "a", label: "Pull traces or profiles of the slowest 1% of requests to see where their time goes" },
      { id: "b", label: "Ship the faster serializer, since 3× faster serialization will shorten the tail too" },
      { id: "c", label: "Add instances, since a slow tail almost always means the fleet is short on capacity" },
      { id: "d", label: "Alert on the average instead, since a few outliers skew p99 and make it noisy" },
    ],
    correctId: "a",
    explanation:
      "The average hides the problem: the slow 1% are a different population, and their time is likely going somewhere specific (a lock wait, a missing index for some customers, a slow downstream call), not into serialization that every request already does quickly. Measure where those requests spend their time before choosing a fix. A faster serializer saves a few milliseconds per request and probably none of the 2.5 s tail; more instances do not help if the time is spent waiting on one dependency; and switching the alert to the average just stops you seeing what users feel.",
    tags: { level: "senior", skill: "measurement", domains: ["observability"] },
  },
  {
    id: 509,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A service deploys with a rolling update, which replaces old pods a few at a time, so v41 and v42 pods serve traffic together for about 15 minutes. v42 replaces the `users.fullname` column with `display_name`.\n\nWhich statements are true? (select all)",
    options: [
      { id: "a", label: "Renaming the column in a migration just before v42 starts is safe, since the overlap is short" },
      { id: "b", label: "Readiness probes keep v41 pods safe from the rename, since they stop traffic to failing pods" },
      { id: "c", label: "Add `display_name` and write both columns, backfill, switch reads later, then drop `fullname`" },
      { id: "d", label: "A flag on the switch to reading `display_name` lets the team move reads back without a deploy" },
      { id: "e", label: "Once `fullname` is dropped, rolling back to v41 is still a quick image rollback" },
    ],
    correctIds: ["c", "d"],
    explanation:
      "Expand-contract spreads the change across releases so every running version always finds the columns it uses, and a flag on the read switch gives a kill switch that works in seconds while both columns are still written. Renaming up front breaks every v41 request for the whole rollout, however short. Readiness probes only stop traffic to pods that fail their probe, and v41's probe passes while its queries fail. After the contract step v41 can no longer run against the schema, which is why the drop waits until a rollback to v41 is no longer needed.",
    explainIllustration: {
      kind: "svg",
      diagram: "expand-contract",
      alt: "Five steps (expand, dual-write, backfill, read new, contract) showing how the app uses the old and new columns at each step",
      caption: "Old and new app versions both work at every step",
    },
    tags: { level: "senior", skill: "design", domains: ["release-engineering", "data", "feature-flags"] },
  },
  {
    id: 510,
    type: "single",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A nightly job wraps each customer account's (tenant's) invoice sync as shown below. On-call sees only the new message, with a stack pointing at the `throw`, and cannot tell whether an API timed out or a row failed validation.\n\nWhich change keeps the original error, with its type and stack, attached?\n\n```ts\ntry {\n  await syncInvoices(tenantId);\n} catch (err) {\n  throw new Error('invoice sync failed for ' + tenantId);\n}\n```",
    options: [
      { id: "a", label: "Replace the body with `catch {}` so one bad tenant cannot stop the nightly batch" },
      { id: "b", label: "Pass the original as a cause: `new Error(msg, { cause: err })`" },
      { id: "c", label: "Put the original text into the new one: `new Error(msg + ': ' + String(err))`" },
      { id: "d", label: "Log `err.message` on its own line just before throwing the new error" },
    ],
    correctId: "b",
    explanation:
      "The `cause` option (Node 16.9+) keeps the original error object, so its type, message and stack travel with the new one, and Node prints the chain as `[cause]` when the error is logged. Copying `String(err)` keeps the error's name and message as text but loses its stack and the original error object; logging `err.message` loses even the type name. Either way you still cannot see where it failed. An empty `catch {}` is worse: the failure disappears and the job reports success.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["languages", "observability"] },
  },
  {
    id: 511,
    type: "multi",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A payments service logs lines like the one below. On-call cannot follow one failed checkout across the API, the queue worker and the payment adapter.\n\nWhich changes should the team make? (select all)\n\n```ts\nconsole.log('charged ' + email + ' ' + amount + ' ok')\n```",
    options: [
      { id: "a", label: "Log JSON objects with fixed field names such as `orderId`, `amount` and `durationMs`" },
      { id: "b", label: "Log each full incoming request, headers included, so any failure can be replayed later" },
      { id: "c", label: "Create a request id at the edge, pass it along to calls and jobs, and add it to every line" },
      { id: "d", label: "Keep the customer's email in each line, since support searches the logs by email" },
      { id: "e", label: "Configure the logger to redact keys such as `authorization`, `password` and `cardNumber`" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "Structured fields can be filtered and aggregated, and a correlation id carried through every hop lets one query pull the whole story of a single checkout. Redaction stops secrets reaching logs by accident. Logging full requests copies tokens and card data into a system many people can read, and logs are rarely held to the same retention and access rules as the database. Log a stable user id instead of the email, so support can still search without spreading personal data.",
    tags: { level: "senior", skill: "convention", domains: ["observability", "security"] },
  },
  {
    id: 512,
    type: "match",
    topic: "engineering",
    difficulty: "medium",
    prompt: "Match each code review situation to the best response.",
    left: [
      { id: "dup", label: "A second endpoint needs a CSV export that is similar to, but not the same as, the first" },
      { id: "reach", label: "The billing module reads `orders._internalCache` directly to save a query" },
      { id: "flags", label: "A new call site reads `handle(data, true, false)`, where the booleans switch modes" },
      { id: "mixed", label: "One 900-line PR mixes a rename across 40 files with a pricing behaviour change" },
    ],
    right: [
      { id: "split-pr", label: "Land the mechanical change first, then review the behaviour change on its own" },
      { id: "public-api", label: "Ask the owning module for a public function and depend only on that" },
      { id: "wait", label: "Accept the copy for now; extract shared code when a third case shows what varies" },
      { id: "names", label: "Split it into named functions, or take an options object, so callers read clearly" },
    ],
    pairs: { dup: "wait", reach: "public-api", flags: "names", mixed: "split-pr" },
    explanation:
      "Two cases rarely show which parts truly vary, so an abstraction built now tends to grow flags for every difference; a third case shows the real shape. Reading another module's private field couples billing to internals the orders team may change at any time, so depend on a public function instead. Positional booleans hide intent at the call site, and named functions or an options object make it readable. Mixing a large mechanical change with a behaviour change buries the risky lines, so reviewers miss them.",
    tags: { level: "senior", skill: "convention", domains: ["languages", "architecture"] },
  },
  {
    id: 513,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A lead is about to move invoice generation from a nightly cron job to an event-driven worker; a mistake could double-bill or skip customers. Before coding starts, they write a short design doc. Which belong in it? (select all)",
    options: [
      { id: "a", label: "The problem, and what success looks like, in a few sentences" },
      { id: "b", label: "Full class and method signatures for every new file in the worker" },
      { id: "c", label: "The options considered, the one chosen, and why the others lost" },
      { id: "d", label: "The rollout: milestones, how trouble is detected, and how to roll back" },
      { id: "e", label: "A fixed ship date agreed before the riskiest part has been tried" },
      { id: "f", label: "The open unknowns, with an early milestone that tests the riskiest" },
    ],
    correctIds: ["a", "c", "d", "f"],
    explanation:
      "A design doc exists so reviewers can challenge the decision before it is expensive to change: the problem, the options and the reasoning, plus how the change ships safely and how it is undone. Listing the unknowns and scheduling the riskiest first (here, exactly-once billing under retries) turns a guess into an estimate that firms up as milestones land. Full signatures go stale within days and pull review toward naming instead of the decision. Committing a date before the riskiest unknown has been tested is the usual cause of a missed date.",
    tags: { level: "lead", skill: "design", domains: ["release-engineering", "architecture"] },
  },
  {
    id: 514,
    type: "single",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A team has one sprint for tech debt and three candidates:\n\n- A hand-written date helper that is hard to read, but hasn't changed in two years and has no open bugs\n- The deploy script, which needs manual steps and contributed to two of the last five incidents\n- Moving to a newer test runner the engineers prefer\n\nWhich should go first?",
    options: [
      { id: "a", label: "The date helper, because it is the hardest code to read in the repository" },
      { id: "b", label: "The test runner, because developer satisfaction drives long-term velocity" },
      { id: "c", label: "The deploy script, because releases depend on it and it keeps causing incidents" },
      { id: "d", label: "Split the sprint evenly so each of the three makes some progress" },
    ],
    correctId: "c",
    explanation:
      "Rank debt by what it costs while it stays: the deploy script is touched on every release and has a track record of outages, so fixing it removes the most risk per day of work. Ugly code that nobody changes and that has no bugs costs almost nothing to leave alone. The test runner may be worth doing, but preference is not a cost the team is paying today. Splitting the sprint three ways usually finishes none of them, which delivers none of the benefit.",
    tags: { level: "lead", skill: "tradeoff", domains: ["incident-response", "release-engineering"] },
  },
];
