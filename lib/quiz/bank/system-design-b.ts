import type { QuizQuestion } from "../types.ts";

/** Senior and lead system design: trade-offs, failure modes, estimation. Generic invented scenarios. */
export const systemDesignBQuestions: QuizQuestion[] = [
  {
    id: 441,
    type: "multi",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A profile service writes to one PostgreSQL primary and serves reads from three async replicas, picking a random replica per request. Which statements are true? (select all)",
    options: [
      { id: "a", label: "Right after a user saves a new display name, their next page load can show the old one" },
      { id: "b", label: "Sending that user's reads to the primary for a few seconds after they write fixes it for them" },
      { id: "c", label: "Pinning each session to one replica stops a refresh from showing older data than the last one" },
      { id: "d", label: "Pinning each session to one replica also guarantees users see their own writes at once" },
      { id: "e", label: "Adding two more replicas would let the primary accept more writes per second" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Async replicas apply writes a little after the primary commits them, so a read routed to a lagging replica can miss the user's own write; read-your-writes fixes that by reading from the primary for a short window, or by waiting until the replica has replayed past the write's log position. Pinning a session to one replica gives monotonic reads (time never goes backwards), but that replica can still be behind the user's own write, so it is not read-your-writes. More replicas add read capacity only: every replica replays every write, and the primary still does all of them.",
    explainIllustration: {
      kind: "svg",
      diagram: "replication-lag",
      alt: "A client writes to the primary, the async copy to the replica lags, and the client's next read from the replica returns the old value",
      caption: "Read-your-writes: route that user's reads to the primary for a short window",
    },
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "data"] },
  },
  {
    id: 442,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A queue consumer acknowledges each message as soon as it receives it, then processes it. This gives at-least-once processing: if the process crashes mid-way, the broker redelivers the message.",
    correct: false,
    explanation:
      "Once a message is acked the broker considers it done and will not redeliver it, so a crash after the ack loses the work. Acking before processing gives at-most-once. For at-least-once, ack only after the work (and its database commit) has finished, and make the handler idempotent because a crash between commit and ack causes a redelivery.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "queues-async"] },
  },
  {
    id: 443,
    type: "fill",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "An order service appends about 2,000 events per second (average) to an event log. Each event is about 1 KB. The log keeps 7 days of events and stores 3 copies of everything. Estimate the disk the log needs, in terabytes (TB). Round numbers are fine; within ±30% counts.",
    accept: ["≈ 3.6 TB"],
    numeric: { value: 3.63, tolerance: 0.3 },
    placeholder: "TB",
    explanation:
      "2,000 × 1 KB = 2 MB/s; × 86,400 s ≈ 173 GB per day; × 7 days ≈ 1.2 TB; × 3 copies ≈ 3.6 TB. Forgetting the replication factor is the most common miss and undercounts by 3×. In practice you then add headroom for growth and keep disks well below full, so you would provision noticeably more than 3.6 TB.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "queues-async", "data"] },
  },
  {
    id: 444,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A shared `invoices` table for 20,000 tenants is outgrowing one PostgreSQL server. 95% of queries list or read invoices for a single tenant, and the largest tenant has about 2% of the rows. Which shard key fits best?",
    options: [
      { id: "a", label: "`created_at` month, so old months can be archived easily" },
      { id: "b", label: "`status`, since most queries filter on open or paid invoices" },
      { id: "c", label: "`tenant_id` (hashed), so each tenant's invoices sit on one shard" },
      { id: "d", label: "`invoice_id` (a random UUID), for the most even spread of rows" },
    ],
    correctId: "c",
    explanation:
      "`tenant_id` has high cardinality, no tenant is big enough to overload a shard, and it matches the main query, so most reads hit exactly one shard. A random `invoice_id` spreads rows evenly but turns every per-tenant list into a scatter-gather across all shards. A time key sends all new writes to the current month's shard, and `status` has only a handful of values, so a few shards would hold everything.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "data", "multi-tenancy"] },
  },
  {
    id: 445,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "An `events` table is sharded by `hash(account_id)` across 16 shards. One account's new integration now writes about 40% of all events. Its shard sits at 100% CPU while the other 15 idle at around 20%. Which fix addresses the cause?",
    options: [
      { id: "a", label: "Double to 32 shards and rehash every account across them" },
      { id: "b", label: "Switch to a hash function with a more even distribution" },
      { id: "c", label: "Give the hot shard a larger connection pool for more parallel writes" },
      { id: "d", label: "Split that account's key into sub-keys across shards and fan reads in" },
    ],
    correctId: "d",
    explanation:
      "The problem is one hot key, and any hash function maps one key to one shard, so more shards or a better hash leave 40% of the traffic in the same place. Salting the key (`account_id#0` to `account_id#7`) spreads its writes over several shards, at the cost of reading all sub-keys and merging. A bigger pool only adds contention on a machine that is already saturated, and a dedicated shard won't help here because 40% of total traffic is more than one shard's hardware can absorb.",
    explainIllustration: {
      kind: "svg",
      diagram: "hot-partition",
      alt: "Four shards keyed by hash; one hot key sends most traffic to one shard while the others sit mostly idle",
      caption: "A hot key stays hot under any hash: split or salt it",
    },
    tags: { level: "senior", skill: "incident", domains: ["architecture", "data"] },
  },
  {
    id: 446,
    type: "boolean",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A cache cluster places keys with `hash(key) % N`. Growing it from 8 to 9 nodes moves only about one-ninth of the keys, since only the new node needs data.",
    correct: false,
    explanation:
      "With modulo placement a key stays put only when `hash % 8` equals `hash % 9`, which holds for 8 of every 72 hash values, so about 89% of keys move and the cache hit rate collapses during the change. Consistent hashing (or a fixed set of virtual slots assigned to nodes) moves only the roughly 1/9 of keys the new node takes over. This is why resharding a modulo-placed store is painful and usually needs a planned migration.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "data"] },
  },
  {
    id: 447,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Order the steps of a transactional outbox that publishes `order.placed` (first → last).",
    items: [
      { id: "relay", label: "A relay reads unsent outbox rows, publishes them to the broker, then marks them sent" },
      { id: "begin", label: "Begin a database transaction" },
      { id: "consume", label: "The consumer skips the event if its id is already recorded, else handles it" },
      { id: "insert", label: "Insert the order row and an `order.placed` row into the `outbox` table" },
      { id: "commit", label: "Commit the transaction" },
    ],
    correctOrder: ["begin", "insert", "commit", "relay", "consume"],
    explanation:
      "The order and its event commit or roll back together, so there is never an order without an event or an event for a rolled-back order. The relay publishes before it marks rows sent; if it crashes in between, it publishes the same rows again on restart, which makes delivery at-least-once. That is why the consumer must dedupe on the event id. A change-data-capture reader on the outbox table can replace the polling relay with the same guarantees.",
    explainIllustration: {
      kind: "svg",
      diagram: "outbox",
      alt: "A service writes the business row and an outbox row in one transaction; a relay publishes outbox rows to the broker and marks them sent; consumers dedupe",
      caption: "One transaction for the row and the event; the relay gives at-least-once",
    },
    tags: { level: "senior", skill: "design", domains: ["architecture", "queues-async", "data"] },
  },
  {
    id: 448,
    type: "hotspot",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Billing sometimes never hears about orders that exist in the database, and the broker has no matching event. Click the line that causes it.",
    code: `async function placeOrder(input: OrderInput) {
  const order = await db.transaction(async (tx) => {
    const created = await tx.order.create({ data: input });
    await tx.stock.decrement(created.items);
    return created;
  });
  await broker.publish("order.placed", { orderId: order.id });
  return order;
}`,
    regions: [
      { id: "r1", label: "Line 3: create the order in the transaction", startLine: 3, endLine: 3 },
      { id: "r2", label: "Line 4: decrement stock", startLine: 4, endLine: 4 },
      { id: "r3", label: "Line 7: publish the event", startLine: 7, endLine: 7 },
      { id: "r4", label: "Line 8: return the order", startLine: 8, endLine: 8 },
    ],
    correctRegionId: "r3",
    explanation:
      "The publish runs after the commit as a second, separate write, so a crash, deploy or broker error at that moment leaves a committed order with no event. Moving the publish inside the transaction fails the other way: the event can go out and then the transaction rolls back. Write an outbox row in the same transaction and let a relay publish it; the create and stock lines are fine because they commit atomically together.",
    explainIllustration: {
      kind: "svg",
      diagram: "outbox",
      alt: "The commit-then-publish path is crossed out; instead the business row and outbox row commit together and a relay publishes",
      caption: "Commit-then-publish is a dual write; the outbox removes it",
    },
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "queues-async", "data"] },
  },
  {
    id: 449,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A payments team's consumer reads `invoice.due` events and charges cards through an external payment API. They ask the platform team to turn on the broker's transactional exactly-once mode, which commits consumer offsets atomically with messages written back to the broker. What should the platform team tell them protects against a double charge if the consumer crashes after charging but before committing its offset?",
    options: [
      { id: "a", label: "The exactly-once mode, because the offset commit and the output are atomic" },
      { id: "b", label: "Sending an idempotency key derived from the event id with every charge call" },
      { id: "c", label: "Committing the offset before the charge call, so a crash never replays it" },
      { id: "d", label: "Keeping processed event ids in the consumer's memory and skipping repeats" },
    ],
    correctId: "b",
    explanation:
      "The broker's transaction covers only what happens inside the broker; the card charge is an external side effect it cannot roll back, so a crash before the offset commit still replays the event. A stable idempotency key lets the payment API recognise the retry and return the first result, which is what exactly-once effects means in practice: at-least-once delivery plus idempotent processing. Committing first makes it at-most-once and can skip charges, and an in-memory set is gone after exactly the crash in question.",
    tags: { level: "lead", skill: "tradeoff", domains: ["architecture", "queues-async"] },
  },
  {
    id: 450,
    type: "multi",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A consumer reads one partition of an ordered log. One message refers to a customer that was deleted, so handling it throws every time. The consumer retries it immediately and forever, and that partition's lag keeps growing while the others are fine. Which changes are right? (select all)",
    options: [
      { id: "a", label: "Raise the retry limit so the message gets more chances to succeed" },
      { id: "b", label: "After a capped number of attempts, move it to a dead-letter queue and continue" },
      { id: "c", label: "Retry timeouts with backoff, but dead-letter errors like a missing customer at once" },
      { id: "d", label: "Catch every error and acknowledge the message so the partition keeps moving" },
      { id: "e", label: "Alert on dead-letter queue depth and keep a tool to redrive messages after a fix" },
    ],
    correctIds: ["b", "c", "e"],
    explanation:
      "A poison message never succeeds, so more retries only block the partition longer; cap attempts, then dead-letter it so the rest of the partition can flow. Transient errors (timeouts, 503s) deserve backoff, while permanent ones (bad data, missing records) gain nothing from retries. Acking every error silently drops data, whereas a dead-letter queue with an alert and a redrive path keeps it recoverable. If later messages for the same key depend on the skipped one, park that key too so per-key order isn't broken.",
    tags: { level: "senior", skill: "incident", domains: ["architecture", "queues-async"] },
  },
  {
    id: 451,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Balance-change events must be applied in order for each account, but order across accounts doesn't matter. Today one partition and one consumer handle them all, and the consumer can't keep up. What scales this while keeping the ordering that matters?",
    options: [
      { id: "a", label: "Use 32 partitions keyed by `account_id`, with consumers sharing the partitions" },
      { id: "b", label: "Use 32 partitions with round-robin placement, and sort by event timestamp" },
      { id: "c", label: "Keep one partition, and process its messages on 32 threads in the consumer" },
      { id: "d", label: "Keep one partition, because any parallel consumers break the ordering" },
    ],
    correctId: "a",
    explanation:
      "Keying by `account_id` sends every event for an account to the same partition, which is read in order by one consumer at a time, while different accounts proceed in parallel. Round-robin scatters one account's events over consumers that run at different speeds, and timestamps from different producers can't reliably restore the order. Threads that take messages without regard to account reorder one account's events just like separate consumers do (spreading work across threads by `account_id` would keep order, but one partition still caps throughput and complicates offset commits), and global ordering is a requirement nobody stated that caps throughput at one consumer. When adding partitions to a live topic, remember that existing keys can map to new partitions, so drain or cut over first.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "queues-async"] },
  },
  {
    id: 452,
    type: "match",
    topic: "architecture",
    difficulty: "hard",
    prompt: "Match each multi-tenant data model to its main trade-off.",
    left: [
      { id: "l1", label: "Shared tables with a `tenant_id` column on every row" },
      { id: "l2", label: "One schema per tenant in a single database" },
      { id: "l3", label: "One database per tenant" },
      { id: "l4", label: "Shared tables for small tenants, dedicated databases for a few large ones" },
    ],
    right: [
      { id: "r1", label: "Cheapest to run and one migration for everyone, but one missing tenant filter leaks data" },
      { id: "r2", label: "Separate tables per tenant, but every migration runs once per schema and the catalog keeps growing" },
      { id: "r3", label: "Strongest isolation, per-tenant restore and residency, but the most servers and connections to run" },
      { id: "r4", label: "Keeps the common case cheap and stops big tenants starving others, but two provisioning paths" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3", l4: "r4" },
    explanation:
      "Isolation and operating cost move in opposite directions. Shared tables are the cheapest but depend on every query (or row-level security) filtering by tenant. Schema-per-tenant separates tables but multiplies migrations and catalog objects, while database-per-tenant isolates load, backups and location at the highest cost. Most products end up hybrid: pooled by default, with dedicated capacity for the few tenants big enough to need it.",
    tags: { level: "lead", skill: "tradeoff", domains: ["architecture", "multi-tenancy", "data"] },
  },
  {
    id: 453,
    type: "hotspot",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "In this multi-tenant API, any signed-in user can archive another company's project if they know its id. Click the line that makes this possible.",
    code: `app.post("/api/projects/:id/archive", requireAuth, async (req, res) => {
  const { tenantId, reason } = req.body;
  const project = await db.project.findFirst({
    where: { id: req.params.id, tenantId },
  });
  if (!project) return res.status(404).end();
  await db.project.update({ where: { id: project.id }, data: { archived: true, reason } });
  res.status(204).end();
});`,
    regions: [
      { id: "r1", label: "Line 1: route with `requireAuth`", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: read input from the body", startLine: 2, endLine: 2 },
      { id: "r3", label: "Lines 3–5: look up the project", startLine: 3, endLine: 5 },
      { id: "r4", label: "Line 7: archive the project", startLine: 7, endLine: 7 },
    ],
    correctRegionId: "r2",
    explanation:
      "`tenantId` comes from the request body, so the caller chooses which tenant to act as and the tenant filter on lines 3–5 checks nothing. The tenant must come from the authenticated session (for example `req.user.tenantId` set by `requireAuth`). The lookup and update are correctly scoped once that value is trustworthy, and `requireAuth` proves who the user is, not which tenant's data they may touch.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "multi-tenancy", "security", "authn-authz"] },
  },
  {
    id: 454,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "All tenants share one job queue and 200 workers, processed first-in, first-out. At 01:00 one large tenant's import enqueues 2 million jobs, and every other tenant's password-reset emails and exports wait for hours. What should the platform change?",
    options: [
      { id: "a", label: "Autoscale workers on total queue depth so any backlog clears sooner" },
      { id: "b", label: "Ask the large tenant to split imports into small batches over the day" },
      { id: "c", label: "Move password resets to a priority queue and leave other jobs as they are" },
      { id: "d", label: "Schedule fairly across tenants with per-tenant caps, plus a pool for the largest" },
    ],
    correctId: "d",
    explanation:
      "With FIFO, whoever enqueues the most decides everyone's wait. Per-tenant queues served in turn, with a per-tenant concurrency cap, bound how much of the pool one tenant can take, and the biggest tenants can get their own pool. Autoscaling keeps the same order, so small tenants still wait behind the backlog, and it can overload the database the jobs hit. A priority lane fixes one job type but leaves exports starving, and asking one customer to behave fixes nothing for the next.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "multi-tenancy", "queues-async"] },
  },

  // Case study: concert on-sale (ids 455–458, consecutive)
  {
    id: 455,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    scenario: "ticket-onsale",
    prompt:
      "Which of these are hard invariants for this on-sale, where a single violation is a correctness bug rather than a slow or degraded experience? (select all)",
    options: [
      { id: "a", label: "The seat map shows live availability to everyone viewing it" },
      { id: "b", label: "A seat is never sold to two different buyers" },
      { id: "c", label: "Buyers are served in exactly the order they arrived" },
      { id: "d", label: "A seat held by one buyer can't be bought by another until the hold expires" },
      { id: "e", label: "Unpaid holds go back on sale at exactly the 10-minute mark" },
    ],
    correctIds: ["b", "d"],
    explanation:
      "No oversell, including no sale of a seat that someone else is still holding, is the invariant the purchase path must enforce in the database even under overload. The seat map can be seconds stale because the hold attempt is the authoritative check, and releasing a hold a few seconds late only delays a resale. Arrival order is a fairness goal that a waiting room approximates; nothing is corrupted if two buyers swap places.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "data"] },
  },
  {
    id: 456,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    scenario: "ticket-onsale",
    prompt:
      "2 million people over 600 seconds averages about 3,300 arrivals per second, so sizing the seat service for about 3,300 requests per second is enough.",
    correct: false,
    explanation:
      "Two things break that estimate. Each person makes many requests (event page, seat map, availability polls, hold attempts, checkout), so requests per second are a multiple of arrivals. Arrivals also bunch up at 10:00:00, so the first minute runs far above the 10-minute average. Size for peak requests, not average arrivals, or admit people at a controlled rate.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 457,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    scenario: "ticket-onsale",
    prompt: "How should \"hold this seat for 10 minutes\" be written so two buyers can never both hold the same seat?",
    options: [
      { id: "a", label: "Read the seat; if it is `available`, set it to `held` in a second statement" },
      { id: "b", label: "`SELECT … FOR UPDATE` the seat and keep that transaction open until payment" },
      { id: "c", label: "One `UPDATE … SET status = 'held' WHERE id = $1 AND status = 'available'`" },
      { id: "d", label: "Check availability in a cache, then write the hold to the database via a queue" },
    ],
    correctId: "c",
    explanation:
      "A single conditional update is atomic: only one buyer's statement changes the row, and an update count of 0 tells the others the seat is gone. It also stores `held_by` and `hold_expires_at`; a sweeper (or an extra `OR hold_expires_at < now()` condition) frees expired holds, and payment must confirm with the same kind of conditional update so a late payment can't buy a resold seat. Check-then-write races between the read and the write, a row lock held for up to 10 minutes ties up a database connection per buyer, and a cache plus async write can approve two buyers before either hold lands.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "data"] },
  },
  {
    id: 458,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    scenario: "ticket-onsale",
    prompt:
      "The team launches without a waiting room. Seat holds are short transactions on one database that also serves search and accounts, and each app server has a fixed-size connection pool. At 10:00:20, search and account pages time out too, while app-server CPU is at 40% and the CDN's hit rate is normal. What most likely broke first?",
    options: [
      { id: "a", label: "Hold requests queue on row locks for popular seats and occupy every pooled connection" },
      { id: "b", label: "The CDN can't serve the event page's images and scripts to 2 million browsers" },
      { id: "c", label: "The payment provider started rate-limiting the site's checkout requests" },
      { id: "d", label: "Autoscaling can't add app servers fast enough, so the load balancer queues requests" },
    ],
    correctId: "a",
    explanation:
      "Thousands of holds per second target the same popular seat rows, each waits for the previous one's row lock, and every waiting request keeps a pooled connection, so search and account pages have no connection to use. CPU at 40% rules out the app tier, a normal CDN hit rate rules out static assets, and a payment limit would only hurt checkout. Adding app servers makes it worse by opening more connections to the same hot rows; the fix is a waiting room that admits buyers at a rate inventory can handle, plus a separate pool or database for inventory so the rest of the site is isolated.",
    tags: { level: "senior", skill: "incident", domains: ["architecture", "data"] },
  },

  // Case study: webhook delivery (ids 459–462, consecutive)
  {
    id: 459,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    scenario: "webhook-delivery",
    prompt: "Product asks what delivery guarantee to document for customers' webhook endpoints. What should the team promise?",
    options: [
      { id: "a", label: "Exactly-once delivery: each event reaches the endpoint one time" },
      { id: "b", label: "At-least-once delivery, in the exact order events happened per customer" },
      { id: "c", label: "At-least-once delivery with a unique event id and a signature to verify" },
      { id: "d", label: "Best effort: one attempt, and customers poll an API for anything missed" },
    ],
    correctId: "c",
    explanation:
      "If the customer's server processes an event but the 200 response is lost to a timeout, the sender can't tell and must retry, so duplicates are unavoidable and exactly-once can't be promised. At-least-once with a stable event id lets receivers dedupe, and a signed payload (with a timestamp) lets them reject forged or replayed requests. Strict per-customer ordering would stall every later event behind one failing delivery for hours, so document that order isn't guaranteed. One attempt would lose events whenever an endpoint is down, which the brief says happens for hours.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "queues-async", "security"] },
  },
  {
    id: 460,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    scenario: "webhook-delivery",
    prompt: "Estimate the peak webhook sends per second. Round numbers are fine; within ±30% counts.",
    accept: ["≈ 2,900"],
    numeric: { value: 2894, tolerance: 0.3 },
    placeholder: "sends per second",
    explanation:
      "50 million / 86,400 s ≈ 580 sends per second on average; × 5 ≈ 2,900 per second at peak, before counting retries. Throughput is not the hard part: at 20 seconds per slow request, even a small share of sends needs thousands of requests in flight at once (concurrency ≈ rate × latency), so the worker design matters more than raw rate.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "queues-async"] },
  },
  {
    id: 461,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    scenario: "webhook-delivery",
    prompt:
      "A customer's endpoint goes down for 4 days. The policy keeps retrying an event for at most 3 days. Order what happens to one event sent at the start of the outage (first → last).",
    items: [
      { id: "dlq", label: "It passes the 3-day max age and moves to the customer's dead-letter list" },
      { id: "first", label: "The first attempt fails after a 30-second timeout" },
      { id: "replay", label: "The customer fixes the endpoint and replays it from the dashboard" },
      { id: "backoff", label: "Retries run at exponentially growing, jittered intervals, capped at a few hours" },
    ],
    correctOrder: ["first", "backoff", "dlq", "replay"],
    explanation:
      "Exponential backoff stops a dead endpoint from eating worker time, and jitter keeps thousands of queued retries from all landing at the same moment when it comes back. A max age bounds storage and tells the customer when the platform has given up; after that the event waits in a dead-letter list instead of disappearing. Alongside this, the platform should email the customer while failures persist and disable the endpoint after sustained failure, then let them replay once it is fixed.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "queues-async"] },
  },
  {
    id: 462,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    scenario: "webhook-delivery",
    prompt:
      "Deliveries use one shared pool of 500 workers with a 30-second timeout. A customer that receives about 10% of all events has an endpoint that starts taking the full 30 seconds on every request, and within minutes every other customer's webhooks are falling further and further behind. Which change stops this from happening again?",
    options: [
      { id: "a", label: "Triple the shared pool to 1,500 workers so there is spare capacity" },
      { id: "b", label: "Cap concurrent requests per endpoint and queue the overflow for that endpoint" },
      { id: "c", label: "Cut the timeout to 2 seconds for every endpoint so workers free up sooner" },
      { id: "d", label: "Pause all deliveries until the slow endpoint recovers, then resume them" },
    ],
    correctId: "b",
    explanation:
      "About 58 sends/s × 30 s means that one customer alone needs about 1,700 workers in flight, so it fills any shared pool and everyone queues behind it. A per-endpoint concurrency cap (with that endpoint's backlog queued separately) confines the slowness to the customer who caused it, and 1,500 workers would still all end up on the slow endpoint. A 2-second timeout would fail endpoints that legitimately take 20 seconds and turn them into endless retries and duplicates, and pausing everyone punishes customers who are healthy.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "queues-async", "multi-tenancy"] },
  },
];
