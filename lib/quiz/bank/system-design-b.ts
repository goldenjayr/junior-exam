import type { QuizQuestion } from "../types.ts";

/** Senior and lead system design: trade-offs, failure modes, estimation. Generic invented scenarios. */
export const systemDesignBQuestions: QuizQuestion[] = [
  {
    id: 441,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A profile service writes to one database primary. Reads go to one of 3 replicas, chosen at random. The replicas copy each write from the primary a moment later (async replication).\n\nWhich statements are true? (select all)",
    options: [
      { id: "a", label: "A user who just changed their name may still see the old one" },
      { id: "b", label: "Reading from the primary briefly after a user's write fixes it for them" },
      { id: "c", label: "Adding more replicas lets the primary handle more writes" },
      { id: "d", label: "Seeing the old name means the write was lost" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "Async replicas lag a little behind the primary, so a read right after a write can return old data. Sending that user's reads to the primary for a few seconds after they write (read-your-writes) fixes it. The write is not lost; the replica just hasn't copied it yet. More replicas add read capacity only, because the primary still does every write and each replica must copy all of them.",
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
      "A queue consumer acks each message (tells the broker \"done\") as soon as it arrives. Only then does it do the work.\n\nIf it crashes mid-work, the broker sends the message again.",
    correct: false,
    explanation:
      "Once a message is acked, the broker treats it as finished and never resends it, so a crash after the ack loses the work. Acking first gives at-most-once processing. To get at-least-once, ack only after the work is done, and make the handler idempotent (safe to run twice), because a crash just before the ack causes a resend.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "queues-async"] },
  },
  {
    id: 443,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An order service writes events to a log that keeps them on disk.\n\n- 2,000 events per second\n- 1 KB per event\n- events are kept for 7 days\n- the log stores 3 copies of everything\n- a day is about 86,400 seconds\n\nAbout how much disk does the log need, in terabytes (TB)?",
    accept: ["≈ 3.6 TB"],
    numeric: { value: 3.63, tolerance: 0.4 },
    placeholder: "TB",
    hint: "Work out the bytes for one day first, then multiply by days and copies.",
    explanation:
      "Multiply rate × size × time × copies. 2,000 × 1 KB = 2 MB per second; × 86,400 s ≈ 173 GB per day; × 7 days ≈ 1.2 TB; × 3 copies ≈ 3.6 TB. Forgetting the 3 copies is the most common miss and gives a third of the real need. In practice you would buy more than this to leave room for growth.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "queues-async", "data"] },
  },
  {
    id: 444,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An `invoices` table holds data for 20,000 customer companies (tenants). It no longer fits on one database server, so you will split its rows across several servers (sharding).\n\n- 95% of queries read one tenant's invoices\n- the biggest tenant has only 2% of the rows\n\nWhich column should decide which server each row goes to?",
    options: [
      { id: "a", label: "`created_at` month, so old months are easy to archive" },
      { id: "b", label: "`status`, since most queries filter by open or paid" },
      { id: "c", label: "`tenant_id`, so each tenant's invoices sit on one server" },
      { id: "d", label: "`invoice_id`, a random UUID, for the most even spread" },
    ],
    correctId: "c",
    explanation:
      "Pick the key your main query filters on, as long as no single value is too big. With `tenant_id`, almost every query hits one server, and no tenant is large enough to overload it. A random `invoice_id` spreads rows evenly but makes every tenant query ask all servers. A month key sends all new writes to one server, and `status` has only a few values, so a few servers would hold everything.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "data", "multi-tenancy"] },
  },
  {
    id: 445,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An `events` table is split across 16 database servers (shards). Each row's shard is picked by `hash(account_id)`.\n\n- one account now sends 40% of all events\n- that account's shard is at 100% CPU\n- the other 15 shards sit at about 20% CPU\n\nWhich fix addresses the cause?",
    options: [
      { id: "a", label: "Double the cluster from 16 to 32 shards" },
      { id: "b", label: "Switch to a hash function that spreads keys more evenly" },
      { id: "c", label: "Give the busy shard a bigger connection pool" },
      { id: "d", label: "Split that account's key into sub-keys on several shards" },
    ],
    correctId: "d",
    hint: "Think about where any hash function sends one single key.",
    explanation:
      "One hot key stays on one shard no matter how many shards or which hash you use, so more shards or a new hash don't help. Splitting it into sub-keys (`account_id#0` to `account_id#7`) spreads its writes over several shards; reads then fetch all sub-keys and merge them. A bigger connection pool only adds more work to a server that is already full.",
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
    difficulty: "medium",
    prompt:
      "A cache cluster picks the node for a key with `hash(key) % N`, where N is the number of nodes. The team adds a 9th node to 8.\n\nOnly about 1 in 9 keys moves to a different node.",
    correct: false,
    hint: "Try one key: where does hash 10 go with 8 nodes, and with 9?",
    explanation:
      "Changing N changes `hash % N` for most keys, so most keys move. For example, hash 10 goes to node 2 with 8 nodes (10 % 8) but node 1 with 9 nodes (10 % 9); overall about 8 in 9 keys move and the cache suddenly misses almost everything. Consistent hashing is the fix: it moves only the roughly 1 in 9 keys the new node takes over.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "data"] },
  },
  {
    id: 447,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A service saves an order and must publish an `order.placed` event. It uses an outbox: a table where the event is saved in the same transaction as the order, then sent later.\n\nPut the steps in order (first → last).",
    items: [
      { id: "relay", label: "A relay sends unsent outbox rows to the broker, then marks them sent" },
      { id: "begin", label: "Begin a database transaction" },
      { id: "consume", label: "The consumer skips events whose id it has already handled" },
      { id: "insert", label: "Insert the order row and an `order.placed` outbox row" },
      { id: "commit", label: "Commit the transaction" },
    ],
    correctOrder: ["begin", "insert", "commit", "relay", "consume"],
    explanation:
      "The order and its event are saved together or not at all. The relay sends a row before marking it sent, so if it crashes in between it sends the row again after a restart. That is why the consumer must skip event ids it has already handled.",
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
    difficulty: "medium",
    prompt:
      "This function saves an order, then publishes an event so the billing service hears about it. Sometimes an order is saved, but billing never gets the event.\n\nClick the line that causes it.",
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
      "Saving and publishing are two separate writes, so a crash or broker error between them leaves an order with no event. Lines 3 and 4 are fine because they commit together in one transaction. The fix is an outbox: save the event as a row in the same transaction and let a separate process publish it.",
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
    difficulty: "medium",
    prompt:
      "A consumer reads `invoice.due` events and charges cards through an outside payment API. After each charge, it tells the broker the event is done. If it crashes between the charge and that step, the broker delivers the event again.\n\nWhat stops the card being charged twice?",
    options: [
      { id: "a", label: "Turn on the broker's exactly-once setting" },
      { id: "b", label: "Send the event id as an idempotency key with each charge" },
      { id: "c", label: "Mark the event done before charging the card" },
      { id: "d", label: "Keep handled event ids in the consumer's memory" },
    ],
    correctId: "b",
    hint: "The charge happens outside the broker, so the broker can't undo it.",
    explanation:
      "Repeats can't be prevented, so make them harmless. An idempotency key is an id the payment API remembers, so a retry with the same key returns the first result instead of charging again. The broker's exactly-once setting only covers writes inside the broker, not an outside charge. Marking done first can skip a charge after a crash, and an in-memory list is lost in that same crash.",
    tags: { level: "lead", skill: "tradeoff", domains: ["architecture", "queues-async"] },
  },
  {
    id: 450,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A consumer handles messages one at a time, in order. The system has a dead-letter queue: a side queue where failed messages wait for someone to fix them.\n\n- one message refers to a deleted customer\n- it fails every time\n- the consumer retries it forever, so every message behind it is stuck\n\nWhich changes are right? (select all)",
    options: [
      { id: "a", label: "Raise the retry limit so it gets more chances" },
      { id: "b", label: "After a few tries, move it to the dead-letter queue" },
      { id: "c", label: "Retry timeouts, but don't retry errors that can never succeed" },
      { id: "d", label: "Catch every error and mark the message done" },
      { id: "e", label: "Alert when the dead-letter queue grows, and allow replays" },
    ],
    correctIds: ["b", "c", "e"],
    explanation:
      "A message that can never succeed must be set aside so the rest can move. More retries just keep the line blocked. Temporary errors like timeouts are worth retrying; a missing customer is not. Marking every failure as done silently loses data, while a dead-letter queue with an alert and a replay tool keeps it recoverable.",
    tags: { level: "senior", skill: "incident", domains: ["architecture", "queues-async"] },
  },
  {
    id: 451,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A log carries balance-change events for many accounts. Today one partition (one ordered lane of the log) and one consumer handle them all, and the consumer can't keep up.\n\n- each account's events must be applied in order\n- order between different accounts doesn't matter\n\nHow do you scale this and keep the order that matters?",
    options: [
      { id: "a", label: "32 partitions, choosing each event's partition by `account_id`" },
      { id: "b", label: "32 partitions, spreading events round-robin" },
      { id: "c", label: "One partition, with 32 threads taking any message" },
      { id: "d", label: "Keep one partition, since any parallelism breaks order" },
    ],
    correctId: "a",
    explanation:
      "Choosing the partition by `account_id` keeps each account's events in one lane, read in order, while different accounts run in parallel. Round-robin and free-for-all threads scatter one account's events across workers running at different speeds, so they can apply out of order. Keeping one partition protects an order nobody needs and can't scale.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "queues-async"] },
  },
  {
    id: 452,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An app stores data for many customer companies (tenants).\n\nMatch each way of storing tenant data to its main trade-off.",
    left: [
      { id: "l1", label: "Shared tables with a `tenant_id` column" },
      { id: "l2", label: "One schema per tenant, in one database" },
      { id: "l3", label: "One database per tenant" },
      { id: "l4", label: "Shared tables, plus own databases for the biggest tenants" },
    ],
    right: [
      { id: "r1", label: "Cheapest, but one missing tenant filter leaks data" },
      { id: "r2", label: "Separate tables on one server, but migrations repeat per schema" },
      { id: "r3", label: "Strongest isolation, but the most servers to run" },
      { id: "r4", label: "Cheap for most tenants, but two setups to maintain" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3", l4: "r4" },
    explanation:
      "More isolation costs more to run. Shared tables are cheapest but rely on every query filtering by tenant. A schema per tenant separates tables but repeats every migration, and a database per tenant isolates everything at the highest cost. Many products mix them: shared by default, dedicated for the few largest tenants.",
    tags: { level: "lead", skill: "tradeoff", domains: ["architecture", "multi-tenancy", "data"] },
  },
  {
    id: 453,
    type: "hotspot",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "In this API, each user belongs to one company (tenant). Any signed-in user can archive another company's project if they know its id.\n\nClick the line where the tenant check gets a value the caller can fake.",
    hint: "Where does `tenantId` come from?",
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
      "Never trust the request to say which tenant the user is. `tenantId` comes from the request body, so the caller can send any company's id and the filter on lines 3–5 checks nothing. Take the tenant from the signed-in session instead (for example `req.user.tenantId`). `requireAuth` proves who the user is, not which company's data they may touch.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "multi-tenancy", "security", "authn-authz"] },
  },
  {
    id: 454,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "All customers (tenants) share one job queue and 200 workers. Jobs run strictly in arrival order.\n\n- at 01:00, one big tenant adds 2 million import jobs\n- every other tenant's password resets and exports now wait for hours\n\nWhat should the platform change?",
    options: [
      { id: "a", label: "Add workers automatically when the queue grows" },
      { id: "b", label: "Ask the big tenant to spread imports over the day" },
      { id: "c", label: "Give password resets a priority queue; leave the rest" },
      { id: "d", label: "Take turns between tenants, with a cap per tenant" },
    ],
    correctId: "d",
    explanation:
      "In a single first-come queue, whoever adds the most jobs decides everyone's wait. Taking turns between tenants, with a cap on how many workers one tenant can use, keeps small tenants moving. More workers keep the same order, so others still wait behind the backlog. A priority queue fixes only password resets, and asking one customer to behave doesn't protect against the next.",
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
      "Some rules in this sale are absolute: breaking one even once is a bug. Others can be a little slow or approximate.\n\nWhich rules must never be broken? (select all)",
    options: [
      { id: "a", label: "The seat map is always perfectly up to date" },
      { id: "b", label: "A seat is never sold to two buyers" },
      { id: "c", label: "Buyers are served in exact arrival order" },
      { id: "d", label: "Nobody can buy a seat another buyer is holding" },
      { id: "e", label: "Unpaid holds return to sale at exactly 10 minutes" },
    ],
    correctIds: ["b", "d"],
    explanation:
      "Never selling a seat twice, including a seat someone else holds, is the rule the database must enforce. The seat map can be a few seconds old, because trying to hold the seat is the real check. A hold released a few seconds late only delays a resale, and two buyers swapping places in line is unfair but breaks nothing.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "data"] },
  },
  {
    id: 456,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    scenario: "ticket-onsale",
    prompt:
      "2 million people arriving over 10 minutes (600 seconds) is about 3,300 people per second.\n\nSizing the seat service for 3,300 requests per second is enough.",
    correct: false,
    explanation:
      "Size for peak requests, not average arrivals. Each person makes many requests (event page, seat map, refreshes, hold attempts, checkout), so requests per second are several times the arrivals. Most people also arrive right at 10:00, so the first minute is far busier than the 10-minute average.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 457,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    scenario: "ticket-onsale",
    prompt:
      "Holding a seat means marking it as held for one buyer for 10 minutes.\n\nWhich way of writing the hold stops two buyers holding one seat, without keeping a database lock open while the buyer pays?",
    options: [
      { id: "a", label: "Read the seat; if available, set it to held in a second query" },
      { id: "b", label: "Lock the row with `SELECT … FOR UPDATE` until payment finishes" },
      { id: "c", label: "One `UPDATE … SET status = 'held' WHERE id = $1 AND status = 'available'`" },
      { id: "d", label: "Check a cache for availability, then queue the database write" },
    ],
    correctId: "c",
    hint: "Think about two requests for the same seat arriving at the same instant.",
    explanation:
      "Check and change the seat in one atomic statement. With the conditional `UPDATE`, only one buyer changes the row; the others see 0 rows updated. A separate read and write lets two buyers both see `available` first. Holding a row lock for up to 10 minutes ties up a database connection per buyer, and a cache plus a queued write can approve two buyers before either write lands.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture", "data"] },
  },
  {
    id: 458,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    scenario: "ticket-onsale",
    prompt:
      "The team launched without a waiting room (a page that lets buyers in a few at a time). At 10:00:20 they see:\n\n- seat holds, search and accounts all use one database\n- each app server has a fixed number of database connections\n- search and account pages are timing out too\n- app server CPU is only 40%\n- the CDN is working normally\n\nWhat most likely broke first?",
    options: [
      { id: "a", label: "Holds wait on locks for popular seats and use up every connection" },
      { id: "b", label: "The CDN can't serve images to 2 million browsers" },
      { id: "c", label: "The payment provider is rate-limiting checkout" },
      { id: "d", label: "Autoscaling can't add app servers fast enough" },
    ],
    correctId: "a",
    hint: "Which limited resource do seat holds, search and accounts all share?",
    explanation:
      "When one feature uses up a shared resource, every feature that needs it fails. Holds queue for the same popular seat rows, each holding a database connection, so search and accounts get none. Low CPU rules out the app servers, a normal CDN rules out images, and a payment limit would hurt only checkout.",
    tags: { level: "senior", skill: "incident", domains: ["architecture", "data"] },
  },

  // Case study: webhook delivery (ids 459–462, consecutive)
  {
    id: 459,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    scenario: "webhook-delivery",
    prompt: "Product wants to document a delivery guarantee for webhooks.\n\nWhat should the team promise customers?",
    options: [
      { id: "a", label: "Exactly once: each event arrives one time only" },
      { id: "b", label: "At least once, in exact order per customer" },
      { id: "c", label: "At least once, with a unique event id and a signature" },
      { id: "d", label: "One attempt only; customers poll an API for missed events" },
    ],
    correctId: "c",
    hint: "If the customer's reply gets lost, can the sender tell whether the event arrived?",
    explanation:
      "Over a network, duplicates are unavoidable, so promise at-least-once and give receivers a way to spot repeats. If the reply to a handled event is lost, the sender must retry, so exactly-once is impossible; a unique event id lets receivers skip repeats, and a signature lets them reject fake requests. Strict ordering would stall every later event behind one failing delivery, and one attempt would lose events whenever an endpoint is down.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "queues-async", "security"] },
  },
  {
    id: 460,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    scenario: "webhook-delivery",
    prompt:
      "Each event is sent as one webhook.\n\n- 50 million events a day\n- the daily peak is about 5× the average\n- a day is about 86,400 seconds\n\nAbout how many webhooks per second are sent at peak?",
    accept: ["≈ 2,900"],
    numeric: { value: 2894, tolerance: 0.4 },
    placeholder: "webhooks per second",
    explanation:
      "Find the average rate, then multiply by the peak factor. 50 million / 86,400 s ≈ 580 per second on average; × 5 ≈ 2,900 per second at peak, before retries. Rounding a day to 100,000 seconds gives 2,500, which is close enough.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "queues-async"] },
  },
  {
    id: 461,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    scenario: "webhook-delivery",
    prompt:
      "A customer's endpoint is down for 4 days. Failed events are retried for at most 3 days. After that they go to a dead-letter list, where the customer can resend them later.\n\nPut what happens to one event in order (first → last).",
    items: [
      { id: "dlq", label: "After 3 days it moves to the dead-letter list" },
      { id: "first", label: "The first attempt fails after a 30-second timeout" },
      { id: "replay", label: "The customer fixes the endpoint and resends the event" },
      { id: "backoff", label: "Retries wait longer each time, with a little randomness" },
    ],
    correctOrder: ["first", "backoff", "dlq", "replay"],
    explanation:
      "Retry with growing waits, give up after a limit, and keep the event for the customer to resend. Growing waits stop a dead endpoint from using up workers, and the randomness stops all waiting retries from firing at the same moment. The dead-letter list keeps the event instead of deleting it, so the customer can resend it once the endpoint is fixed.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "queues-async"] },
  },
  {
    id: 462,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    scenario: "webhook-delivery",
    prompt:
      "Webhooks (about 580 per second overall) are sent by one shared pool of 500 workers. Each request times out after 30 seconds.\n\n- one customer gets about 10% of all events\n- that customer's endpoint now takes the full 30 seconds every time\n- within minutes, every other customer's webhooks fall behind\n\nWhich change stops this from happening again, without breaking endpoints that are slow but working?",
    options: [
      { id: "a", label: "Grow the shared pool to 1,500 workers" },
      { id: "b", label: "Cap how many requests each endpoint can have at once" },
      { id: "c", label: "Cut the timeout to 2 seconds for every endpoint" },
      { id: "d", label: "Pause all deliveries until the slow endpoint recovers" },
    ],
    correctId: "b",
    explanation:
      "Limit each customer's share of the pool so one slow endpoint only slows itself. That customer needs about 58 sends per second × 30 seconds ≈ 1,700 workers busy at once, so it fills any shared pool, even 1,500 workers. A 2-second timeout would break endpoints that are slow but working, and pausing everyone punishes healthy customers.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "queues-async", "multi-tenancy"] },
  },
];
