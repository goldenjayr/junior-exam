import type { QuizQuestion } from "../types.ts";

/** Senior and lead system design: trade-offs, failure modes, estimation. Generic invented scenarios. */
export const systemDesignAQuestions: QuizQuestion[] = [
  {
    id: 423,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A request passes through four calls: mobile app → gateway → orders service → pricing service → database.\n\nEach caller sets a timeout. An inner call should always give up before the caller above it does.\n\nOrder the timeouts from shortest to longest.",
    items: [
      { id: "gateway", label: "Gateway's timeout for orders" },
      { id: "db", label: "Pricing's timeout for the database query" },
      { id: "client", label: "Mobile app's timeout for the gateway" },
      { id: "pricing", label: "Orders' timeout for pricing" },
    ],
    correctOrder: ["db", "pricing", "gateway", "client"],
    explanation:
      "The deeper the call, the shorter its timeout. Each inner timeout must fit inside the timeout of the layer above it, so the database query gets the shortest and the mobile app the longest. If an inner timeout were longer, the outer layer would already have returned an error while the inner layer keeps working on a result nobody will read.",
    tags: { level: "senior", skill: "design", domains: ["architecture"] },
  },
  {
    id: 424,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "The orders service must answer the gateway within 3 seconds. It calls inventory, then pricing, each with a fixed 2-second timeout.\n\n- inventory takes 1.9 s\n- pricing can then run until 3.9 s\n- the gateway gives up at 3 s\n\nHow should orders set the timeout for the pricing call?",
    options: [
      { id: "a", label: "Use a fixed 1.5 s timeout for each call" },
      { id: "b", label: "Raise the pricing timeout to 3 s" },
      { id: "c", label: "Give pricing only the time left of the 3 s" },
      { id: "d", label: "Retry inventory when it takes over 1.5 s" },
    ],
    correctId: "c",
    hint: "Inventory already used 1.9 of the 3 seconds.",
    explanation:
      "Give each downstream call only the time that is left; this is called deadline propagation. After inventory's 1.9 s, pricing gets about 1.1 s, and orders can skip the call if almost no time remains. Fixed 1.5 s timeouts would fail a 1.9 s inventory call even when pricing is fast, a 3 s pricing timeout makes the overrun worse, and retrying inventory wastes the time that is left.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 425,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A shared HTTP client calls `PUT /profiles/{id}`. This call replaces the whole profile, so sending it twice is safe.\n\nWhich failures should the client retry? (select all)",
    options: [
      { id: "a", label: "400 Bad Request: the body failed validation" },
      { id: "b", label: "503 Service Unavailable: the server is overloaded" },
      { id: "c", label: "429 Too Many Requests, with a `Retry-After` header" },
      { id: "e", label: "The connection timed out with no response" },
      { id: "f", label: "403 Forbidden: the caller lacks permission" },
    ],
    correctIds: ["b", "c", "e"],
    explanation:
      "Retry only failures that may go away on their own. A 503 or 429 means the server is busy or limiting you for now (wait at least as long as `Retry-After` says), and a timeout is safe to retry because this `PUT` can run twice without harm. A 400 or 403 will give the same answer every time, so retrying only adds load.",
    tags: { level: "senior", skill: "design", domains: ["architecture"] },
  },
  {
    id: 426,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A request goes gateway → orders → pricing → database. Each of the three callers tries up to 3 times.\n\nWhen the database is down, one user request can cause 3 × 3 × 3 = 27 database calls.\n\nAdding jitter (a random wait before each retry) at every layer prevents those 27 calls.",
    correct: false,
    hint: "Jitter changes when a retry happens. Does it change how many?",
    explanation:
      "Jitter spreads retries out in time, but it does not reduce how many there are. All 27 calls still reach the database, just more spread out. The real fix is to retry at only one layer (usually the one next to the failing service) and let the other layers fail fast, plus a cap on retries, such as at most 10% of normal traffic.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture"] },
  },
  {
    id: 427,
    type: "hotspot",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "2,000 servers all call a config service through this helper. After a short outage, the config service comes back up.\n\nIt is then hit by sharp traffic spikes, all at the same moments, and goes down again.\n\nWhich line causes the spikes?",
    code: `async function callWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  const maxAttempts = 5;
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (!isRetryable(err) || attempt >= maxAttempts) throw err;
      const delayMs = Math.min(8_000, 250 * 2 ** attempt);
      await sleep(delayMs);
    }
  }
}`,
    regions: [
      { id: "r1", label: "Line 2: attempt limit", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: retry loop", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 7: retryable check", startLine: 7, endLine: 7 },
      { id: "r4", label: "Line 8: delay calculation", startLine: 8, endLine: 8 },
      { id: "r5", label: "Line 9: sleep", startLine: 9, endLine: 9 },
    ],
    correctRegionId: "r4",
    hint: "Two servers fail at the same moment. When does each one retry?",
    explanation:
      "Retry delays need randomness, or everyone retries at once. Line 8 gives every server the same delay, so servers that failed together all retry together after 500 ms, 1 s, 2 s and 4 s, and each retry becomes a spike. Adding jitter, `Math.random() * Math.min(8_000, 250 * 2 ** attempt)`, spreads the retries out; the attempt limit and the retryable check are fine.",
    explainIllustration: {
      kind: "svg",
      diagram: "retry-jitter",
      alt: "Without jitter, many clients retry at the same instants and make spikes; with full jitter their retries spread across each backoff window",
      caption: "Jitter turns retry spikes into a smooth spread",
    },
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture"] },
  },
  {
    id: 428,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A circuit breaker (a switch that stops calls to a failing service) protects calls to a slow tax service. The breaker is now open.\n\nWhile open, the breaker still sends a few trial calls to the tax service.",
    correct: false,
    explanation:
      "An open breaker sends no calls at all; it fails every call at once. That stops callers from waiting on timeouts and gives the tax service room to recover. Only after a cool-down does the breaker move to half-open and let a few trial calls through: success closes it, failure opens it again.",
    explainIllustration: {
      kind: "svg",
      diagram: "circuit-breaker",
      alt: "State machine: Closed moves to Open when failures pass a threshold, Open moves to Half-open after a cool-down, and Half-open returns to Closed on success or Open on failure",
      caption: "Only half-open sends trial calls",
    },
    tags: { level: "senior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 429,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Several services behind an online shop go down at once. For each one, you pick a fallback: what the shop does instead.\n\nWhich fallbacks are safe? (select all)",
    options: [
      { id: "a", label: "Recommendations: show a cached list of best sellers" },
      { id: "b", label: "Payments: mark the order paid and charge later" },
      { id: "c", label: "Fraud check on large transfers: skip it and approve" },
      { id: "d", label: "Feature flags: keep the last values cached in memory" },
      { id: "e", label: "Delivery estimate: hide the widget for now" },
    ],
    correctIds: ["a", "d", "e"],
    explanation:
      "A safe fallback drops a nice-to-have feature or reuses a recent value; it never fakes a decision that protects money. Cached best sellers, last-known feature flags and a hidden delivery widget keep the shop working with less detail. Marking orders paid or skipping fraud checks turns an outage into real losses, so those should fail clearly, for example by asking the user to try again.",
    tags: { level: "lead", skill: "design", domains: ["architecture"] },
  },
  {
    id: 430,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An image service has 50 workers. Requests wait in a queue with no size limit, and callers give up after 2 seconds.\n\n- traffic is twice what the workers can handle, for 20 minutes\n- CPU is at 100%\n- requests wait in the queue for up to 40 s\n- almost every caller times out\n\nWhat should you change first?",
    options: [
      { id: "a", label: "Give the queue more memory so nothing is dropped" },
      { id: "b", label: "Limit the queue size and reject extra requests with 503" },
      { id: "c", label: "Raise caller timeouts to 60 s" },
      { id: "d", label: "Make callers retry requests that timed out" },
    ],
    correctId: "b",
    hint: "Who is still waiting for a request that sat in the queue for 40 s?",
    explanation:
      "When overloaded, reject extra work fast instead of queueing it forever. Right now workers spend their CPU on requests whose callers already gave up, so almost no useful work gets done. A size limit keeps queued requests fast enough to finish within 2 s, and rejected callers get a quick 503. More memory makes the wait even longer, 60 s timeouts tie up callers, and retries add load to a service that is already overloaded.",
    tags: { level: "lead", skill: "incident", domains: ["architecture", "queues-async"] },
  },
  {
    id: 431,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Match each pattern to the problem it prevents.",
    left: [
      { id: "bulkhead", label: "Bulkhead (a separate worker pool per dependency)" },
      { id: "breaker", label: "Circuit breaker (stop calling a service that keeps failing)" },
      { id: "jitter", label: "Jitter (a random extra wait before each retry)" },
      { id: "deadline", label: "Deadline propagation (pass the time left to downstream calls)" },
      { id: "bounded", label: "Bounded queue (reject new work when the queue is full)" },
    ],
    right: [
      { id: "r1", label: "Clients that failed together all retry at the same moment" },
      { id: "r2", label: "Downstream services keep working after the caller gave up" },
      { id: "r3", label: "One slow dependency uses every worker, so other endpoints stall" },
      { id: "r4", label: "Under overload, wait times grow until every request times out" },
      { id: "r5", label: "Callers keep waiting on timeouts to a service that is down" },
    ],
    pairs: {
      bulkhead: "r3",
      breaker: "r5",
      jitter: "r1",
      deadline: "r2",
      bounded: "r4",
    },
    explanation:
      "Each pattern targets one specific way systems fail under stress. A bulkhead keeps one slow dependency from taking every worker, and a circuit breaker stops calls to a service that keeps failing. Jitter breaks up waves of retries, deadline propagation lets downstream services drop work nobody is waiting for, and a bounded queue turns overload into fast rejections instead of endless waits.",
    tags: { level: "senior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 432,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Two rate limiters both allow 100 requests per minute.\n\n- Limiter A is a token bucket: it holds up to 100 tokens, each request uses one, and it refills slowly (about 2 tokens per second).\n- Limiter B is a fixed window: it counts requests per clock minute and resets the count to 0 at the start of each minute (12:00, 12:01, …).\n\nA client that has been idle for an hour sends as many requests as it can between 12:00:59 and 12:01:01.\n\nAbout how many requests does each limiter accept?",
    options: [
      { id: "a", label: "A: about 200, B: about 100" },
      { id: "b", label: "A: about 100, B: about 100" },
      { id: "c", label: "A: about 200, B: about 200" },
      { id: "d", label: "A: about 100, B: about 200" },
    ],
    correctId: "d",
    hint: "What happens to limiter B's count at exactly 12:01:00?",
    explanation:
      "A fixed window can let through double the limit around a window boundary. B accepts 100 requests in the last second of the 12:00 minute, then resets at 12:01 and accepts 100 more, so about 200. A starts with a full bucket of 100 and refills only a few tokens in 2 seconds, so about 100. A sliding window, which counts the last 60 seconds instead of the clock minute, closes that gap.",
    explainIllustration: {
      kind: "svg",
      diagram: "token-bucket",
      alt: "A bucket of capacity B refilled at r tokens per second; each request takes a token, and an empty bucket returns 429",
      caption: "Bursts are capped by the bucket's capacity",
    },
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 433,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "The Redis store behind your API's rate limiter goes down. Each route can fail open (serve requests with no limit) or fail closed (reject requests).\n\nThe rule: fail closed only if unlimited traffic would cost money or help attackers.\n\nWhich routes should fail closed? (select all)",
    options: [
      { id: "a", label: "`POST /login`, where attackers try leaked passwords" },
      { id: "b", label: "`GET /catalog`, served mostly from a cache" },
      { id: "c", label: "`POST /verify/sms`, which sends a paid text message" },
      { id: "d", label: "`GET /orders/{id}`, which shows a user's own order" },
      { id: "e", label: "`POST /cart/items`, which adds an item to a cart" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Fail closed only where unlimited traffic does real harm. Unlimited logins let attackers test leaked passwords at full speed, and an unlimited SMS route lets abusers run up the text-message bill. Catalog reads, order reads and cart updates are cheap and harmless to over-serve for a few minutes, so blocking them would cause an outage for no benefit.",
    tags: { level: "lead", skill: "tradeoff", domains: ["architecture", "security"] },
  },
  {
    id: 434,
    type: "hotspot",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Several workers run this nightly job. A Redis key is the lock, and it expires after 60 seconds.\n\n- worker 1 takes the lock, but its run takes 75 s\n- at 60 s the lock expires, and worker 2 takes it\n- at 75 s worker 1 finishes and runs its `finally` block\n\nWhich line lets a third worker start while worker 2 is still running?",
    code: `async function runNightlyBilling() {
  const token = randomUUID();
  const ok = await redis.set("lock:billing", token, { NX: true, PX: 60_000 });
  if (!ok) return;
  try {
    await chargeAllAccounts();
  } finally {
    await redis.del("lock:billing");
  }
}`,
    regions: [
      { id: "r1", label: "Line 2: token", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: take the lock (NX, 60 s expiry)", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: early return", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 6: the job", startLine: 6, endLine: 6 },
      { id: "r5", label: "Line 8: release", startLine: 8, endLine: 8 },
    ],
    correctRegionId: "r5",
    hint: "At 75 s, whose lock is stored in `lock:billing`?",
    explanation:
      "Only delete a lock you still own. At 75 s the key holds worker 2's token, but `del` removes it anyway, so a third worker can take the lock while worker 2 is mid-run. The fix is to delete the key only if it still holds your own `token`, in one atomic step (usually a small Lua script); a separate `get` then `del` can still race. Line 3 is correct: the 60 s expiry means a crashed worker cannot block the job forever.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "data"] },
  },
  {
    id: 435,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Workers A and B share a lock. The lock is a 10-second lease: it belongs to a worker for 10 s, then expires.\n\n- A holds the lock and starts writing a report to shared storage\n- A freezes for 15 s (a garbage-collection pause), so its lease expires\n- B takes the lock and writes its report\n- A wakes up and overwrites B's report\n\nWhich change stops A's late write?",
    options: [
      { id: "a", label: "Number each lease; storage rejects writes with an older number" },
      { id: "b", label: "A checks it still holds the lock just before writing" },
      { id: "c", label: "Make the lease last 60 s instead of 10 s" },
      { id: "d", label: "A releases the lock only if it still owns it" },
    ],
    correctId: "a",
    hint: "A can freeze at any moment, even right after a check.",
    explanation:
      "The storage itself must reject writes from an old lock holder. Each new lease gets a higher number (a fencing token); storage remembers the highest number it has seen, so A's write with the older number is refused. A check before writing can still pass just before A freezes, a longer lease only makes this rarer, and a safe release protects the lock, not the report.",
    tags: { level: "senior", skill: "incident", domains: ["architecture", "data"] },
  },
  {
    id: 436,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A feed shows 20 posts per page, newest first. Page 3 uses `ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 40`.\n\nWhile a user reads page 2, five new posts are added.\n\nPage 3 will still show the right posts, with no repeats.",
    correct: false,
    explanation:
      "`OFFSET` counts rows from the top, so new rows shift every page. Five new posts push everything down five places, and page 3 starts with the last five posts of page 2. Keyset pagination fixes this by starting after the last post seen: `WHERE (created_at, id) < ($lastCreatedAt, $lastId) ORDER BY created_at DESC, id DESC LIMIT 20`.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "data"] },
  },
  {
    id: 437,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Your public API returns a string field `legacy_price`. You want clients to switch to a new number field, `price`, and then remove the old one.\n\nOrder the steps from first to last.",
    items: [
      { id: "wait", label: "Wait until the announced removal date passes" },
      { id: "add", label: "Start returning `price` next to `legacy_price`" },
      { id: "remove", label: "Stop returning `legacy_price`" },
      { id: "announce", label: "Tell clients to move to `price` by a set date" },
    ],
    correctOrder: ["add", "announce", "wait", "remove"],
    explanation:
      "Add the new field first and remove the old one last. Adding a field breaks nobody, so both fields can live side by side. You can only ask clients to move once `price` exists, and removing `legacy_price` is the breaking step, so it waits until the promised date has passed.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "release-engineering"] },
  },
  {
    id: 438,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A notifications API gets a steady daily load, with a busy peak hour.\n\n- 400 million requests per day\n- the peak hour is 3× the average rate\n- a day has 86,400 seconds (round it to 100,000)\n\nEstimate the peak in requests per second.",
    accept: ["≈ 12,000"],
    numeric: { value: 12000, tolerance: 0.3 },
    placeholder: "requests per second",
    explanation:
      "Find the average per second, then multiply by the peak factor. 400 million ÷ 100,000 s ≈ 4,000 per second on average, and 3 × 4,000 ≈ 12,000 per second at peak (about 13,900 with the exact 86,400 s). Plan capacity for the peak, not the average, or the system falls over every busy hour.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 439,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An audit service stores events and keeps them for 2 years.\n\n- 50 million events per day\n- each event takes about 1 KB on disk\n- every event is stored on 3 copies (replicas)\n- 2 years is about 700 days\n\nEstimate the total storage in terabytes.",
    accept: ["≈ 105 TB"],
    numeric: { value: 105, tolerance: 0.4 },
    placeholder: "terabytes",
    explanation:
      "Multiply daily size by days, then by the number of copies. One day is 50 million × 1 KB = 50 GB, 700 days is 35 TB, and 3 copies make about 105 TB. Forgetting the copies (35 TB) is the usual mistake.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "data"] },
  },
  {
    id: 440,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A checkout API runs on a small fleet of servers.\n\n- 6 servers\n- each server has 20 database connections\n- each request holds one connection for 40 ms (0.04 s)\n- each server's CPU can handle 900 requests per second\n\nEstimate how many requests per second the fleet can serve.",
    accept: ["≈ 3,000"],
    numeric: { value: 3000, tolerance: 0.3 },
    placeholder: "requests per second",
    hint: "First work out how many requests per second one connection can serve.",
    explanation:
      "The fleet is limited by whichever resource runs out first. One connection serves 1 ÷ 0.04 s = 25 requests per second, so 20 connections serve 500 per server and 6 servers serve about 3,000. CPU would allow 6 × 900 = 5,400, so the connection pools run out first and extra requests wait for a free connection.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "data"] },
  },
];
