import type { QuizQuestion } from "../types.ts";

/** Senior and lead system design: trade-offs, failure modes, estimation. Generic invented scenarios. */
export const systemDesignAQuestions: QuizQuestion[] = [
  {
    id: 423,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A mobile app calls a gateway, the gateway calls an orders service, orders calls a pricing service, and pricing runs a database query. Order the timeouts from shortest to longest so that no layer keeps working after its caller has given up.",
    items: [
      { id: "gateway", label: "Gateway's timeout on its call to orders" },
      { id: "db", label: "Pricing service's database statement timeout" },
      { id: "client", label: "Mobile app's timeout on its call to the gateway" },
      { id: "pricing", label: "Orders service's timeout on its call to pricing" },
    ],
    correctOrder: ["db", "pricing", "gateway", "client"],
    explanation:
      "Each inner timeout has to fit inside the budget of the layer above it, minus that layer's own work and network time, so the innermost call gets the shortest one. If an inner timeout is longer, the outer layer returns an error while the inner one keeps a connection and a worker busy on a result nobody will read, and a retry from above stacks a second copy on top. Giving the client the shortest timeout is the most common mistake: every slow request then becomes wasted work on every layer below it.",
    tags: { level: "senior", skill: "design", domains: ["architecture"] },
  },
  {
    id: 424,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A gateway gives the orders service a 3 s budget per request. Orders calls inventory and then pricing, each with a fixed 2 s timeout. When inventory takes 1.9 s, pricing can still run until 3.9 s, well after the gateway has returned a 504. Which change stops that without failing requests that could have finished in time?",
    options: [
      { id: "a", label: "Lower both fixed timeouts to 1.5 s so their sum stays under 3 s" },
      { id: "b", label: "Raise the pricing timeout to 3 s so it has more room to finish" },
      { id: "c", label: "Pass the deadline down and give pricing only the time that remains" },
      { id: "d", label: "Retry inventory once whenever it takes longer than 1.5 s" },
    ],
    correctId: "c",
    explanation:
      "With deadline propagation (for example a deadline header or a gRPC deadline), orders gives pricing the roughly 1.1 s that is left and skips the call outright if too little remains, so no work runs past the gateway's budget. Fixed 1.5 s timeouts fail a 1.9 s inventory call even on requests where pricing would have answered in 100 ms. A longer pricing timeout makes the overrun worse, and retrying inventory spends the remaining budget on duplicate work.",
    tags: { level: "senior", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 425,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A shared HTTP client retries failed calls to `PUT /profiles/{id}`, which replaces the whole profile and is idempotent. Which outcomes should it retry, with backoff? (select all)",
    options: [
      { id: "a", label: "400 Bad Request: the body failed validation" },
      { id: "b", label: "503 Service Unavailable from an overloaded instance" },
      { id: "c", label: "429 Too Many Requests with a `Retry-After` header" },
      { id: "d", label: "409 Conflict: the `If-Match` version is out of date" },
      { id: "e", label: "The connection timed out before any response arrived" },
      { id: "f", label: "403 Forbidden: the caller lacks permission for this profile" },
    ],
    correctIds: ["b", "c", "e"],
    explanation:
      "Retry outcomes that are likely to change on their own: 503 and 429 mean the server is temporarily overloaded or limiting you (wait at least as long as `Retry-After` says), and a timeout is safe to retry here only because a `PUT` that replaces the profile is idempotent. A 400, 403, or 409 is deterministic: the same request gets the same answer, so retrying only adds load. A 409 needs the client to re-read the current version and decide again, not to resend.",
    tags: { level: "senior", skill: "design", domains: ["architecture"] },
  },
  {
    id: 426,
    type: "boolean",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A request goes gateway → orders → pricing → database, and each of the three callers makes up to 3 attempts. Adding exponential backoff with jitter at every layer stops this chain from multiplying load on the database during an outage.",
    correct: false,
    explanation:
      "Jitter changes when retries happen, not how many there are: 3 × 3 × 3 = 27 database calls can still come from one user request, just spread over a longer time while new requests keep arriving. The fix is to retry at one layer only (usually the one closest to the failing dependency) and have the others fail fast, plus a retry budget that caps retries at a small share of traffic, such as 10%. Backoff with jitter is still worth keeping on that one layer.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture"] },
  },
  {
    id: 427,
    type: "hotspot",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Every pod in a 2,000-pod fleet uses this helper to call a shared config service. After a 2-second outage, the config service comes back and is knocked over again by sharp traffic spikes that hit at the same moments. Click the line responsible.",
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
    explanation:
      "The delay is the same for every caller, so pods that failed together wait exactly 500 ms, 1 s, 2 s and 4 s and retry in lockstep, which turns each backoff step into a spike. Full jitter fixes it: `Math.random() * Math.min(8_000, 250 * 2 ** attempt)` spreads retries across the whole window. The attempt cap and the `isRetryable` check are correct and bound the total work.",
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
      "A circuit breaker on calls to a slow tax service is open. In this state the breaker still lets a small share of calls through, so it can tell when the tax service has recovered.",
    correct: false,
    explanation:
      "An open breaker fails every call immediately without touching the dependency. That is its purpose: the caller's threads stop waiting on timeouts, and the struggling service gets room to recover. Only after a cool-down does the breaker move to half-open and allow a few trial calls; if they succeed it closes, and if they fail it opens again.",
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
    difficulty: "hard",
    prompt:
      "Circuit breakers open on several dependencies of an online shop at the same time. You are setting the fallback policy for each one. Which fallbacks are sound? (select all)",
    options: [
      { id: "a", label: "Recommendations: show a cached list of best sellers" },
      { id: "b", label: "Payment authorization: mark the order paid and settle later" },
      { id: "c", label: "Fraud scoring on large transfers: skip the score and approve" },
      { id: "d", label: "Feature flags: keep using the last values cached in memory" },
      { id: "e", label: "Delivery estimate on product pages: hide the widget for now" },
    ],
    correctIds: ["a", "d", "e"],
    explanation:
      "A good fallback degrades a nice-to-have feature or reuses a recent known-good value, so the page still works with less detail. Marking orders paid or skipping fraud checks fakes a decision that protects money, turning a dependency outage into direct losses. Those paths should fail clearly instead, for example by asking the user to try again or holding the order as pending.",
    tags: { level: "lead", skill: "design", domains: ["architecture"] },
  },
  {
    id: 430,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "An image service has 50 workers fed by an unbounded in-memory queue, and its callers time out after 2 s. Traffic sits at 2× capacity for 20 minutes: CPU is at 100%, p99 latency reaches 40 s, and almost every caller sees a timeout. As the lead, which change do you push for first?",
    options: [
      { id: "a", label: "Give the queue more memory so that no request is ever dropped" },
      { id: "b", label: "Bound the queue and reject overflow at once with 503s" },
      { id: "c", label: "Raise caller timeouts to 60 s so queued requests can complete" },
      { id: "d", label: "Add a retry in each caller so timed-out requests get a second try" },
    ],
    correctId: "b",
    explanation:
      "Workers are busy on requests whose callers already left, so useful throughput is near zero even at 100% CPU. A queue bounded to what the workers can finish within the 2 s caller timeout keeps admitted requests fast, and rejected callers get a quick 503 (ideally with `Retry-After`) telling them to back off. More memory only makes the queue and the wait longer, 60 s timeouts hold more connections open upstream, and extra retries add load to a service that is already over capacity.",
    tags: { level: "lead", skill: "incident", domains: ["architecture", "queues-async"] },
  },
  {
    id: 431,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Match each resilience pattern to the failure it is meant to stop.",
    left: [
      { id: "bulkhead", label: "Bulkhead (a separate worker pool per dependency)" },
      { id: "breaker", label: "Circuit breaker" },
      { id: "jitter", label: "Jitter on retry backoff" },
      { id: "deadline", label: "Deadline propagation" },
      { id: "bounded", label: "Bounded queue with early rejection" },
    ],
    right: [
      { id: "r1", label: "Clients that failed together retry together in synchronized waves" },
      { id: "r2", label: "Downstream services keep working on requests the caller has abandoned" },
      { id: "r3", label: "One slow dependency uses up every worker, so unrelated endpoints stall" },
      { id: "r4", label: "Latency climbs without limit during overload until every request times out" },
      { id: "r5", label: "Callers keep waiting on timeouts to a dependency that is clearly failing" },
    ],
    pairs: {
      bulkhead: "r3",
      breaker: "r5",
      jitter: "r1",
      deadline: "r2",
      bounded: "r4",
    },
    explanation:
      "A bulkhead caps how many workers one dependency can hold, so a slow payment provider can't starve the search endpoint. A circuit breaker stops calling a dependency that keeps failing, jitter breaks up retry waves, and deadline propagation lets downstream services drop work nobody is waiting for. A bounded queue with early rejection keeps latency for admitted requests flat by turning overload into fast 503s instead of an ever-growing wait.",
    tags: { level: "senior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 432,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Two rate limiters are both meant to allow 100 requests per minute per API key. Limiter A is a token bucket with capacity 100, refilled at 100 tokens per 60 s. Limiter B is a fixed-window counter that resets at the start of each clock minute. A client that has been idle for an hour sends as many requests as it can from 12:00:59 to 12:01:01. About how many does each limiter accept?",
    options: [
      { id: "a", label: "A about 200, B about 100" },
      { id: "b", label: "Both about 100" },
      { id: "c", label: "Both about 200" },
      { id: "d", label: "A about 100, B about 200" },
    ],
    correctId: "d",
    explanation:
      "The token bucket starts full, so it allows a burst of 100 and then only about 1.7 more per second as it refills, roughly 103 in total. The fixed window accepts 100 in the last second of the 12:00 window and another 100 right after it resets at 12:01, so the client gets about 2× the limit across the boundary. A sliding-window log or counter closes that gap by counting the trailing 60 seconds instead of the clock minute.",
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
    difficulty: "hard",
    prompt:
      "The shared Redis behind your API's rate limiter becomes unreachable. Team policy: a route fails closed (rejects requests) only when unlimited traffic would cause direct financial or security harm that outweighs a brief outage of that route; every other route fails open. Which routes should fail closed? (select all)",
    options: [
      { id: "a", label: "`POST /login`, a frequent target of credential stuffing" },
      { id: "b", label: "`GET /catalog`, served mostly from a cache" },
      { id: "c", label: "`POST /verify/sms`, which sends a paid text message per call" },
      { id: "d", label: "`GET /orders/{id}`, which shows a user their own order" },
      { id: "e", label: "`POST /cart/items`, which adds an item to a user's cart" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Unlimited login attempts let attackers test leaked passwords at full speed, and an unlimited SMS route lets abusers run up the text-message bill, so both meet the harm test. Catalog reads, order reads and cart updates are cheap and harmless to over-serve for a few minutes, so blocking them would cause an outage to prevent little. A common middle ground for the fail-closed routes is a strict per-instance in-memory limit until the shared store is back.",
    tags: { level: "lead", skill: "tradeoff", domains: ["architecture", "security"] },
  },
  {
    id: 434,
    type: "hotspot",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Two workers run this job. One night a run takes 75 s, its lock expires at 60 s, and the second worker takes the lock. Leave that overlap aside (fencing tokens will cover it). Which line then lets a third run start while the second is still going?",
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
      { id: "r2", label: "Line 3: acquire with NX and TTL", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: early return", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 6: the job", startLine: 6, endLine: 6 },
      { id: "r5", label: "Line 8: release", startLine: 8, endLine: 8 },
    ],
    correctRegionId: "r5",
    explanation:
      "When the first run finishes at 75 s, plain `DEL` removes the second worker's lock, because it deletes whatever value is stored, so any later trigger can acquire it mid-run. Release must be a compare-and-delete in one atomic step, usually a Lua script: `if redis.call(\"GET\", KEYS[1]) == ARGV[1] then return redis.call(\"DEL\", KEYS[1]) end return 0`. A client-side `GET` followed by `DEL` still races. The acquire line is correct: `NX` with a TTL means a crashed holder can't block the job forever.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "data"] },
  },
  {
    id: 435,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Worker A holds a 10 s lease from a lock service and is writing a report to shared storage. A stalls in a 15 s garbage-collection pause, the lease expires, worker B takes the lease and writes its report, and then A wakes up and overwrites B's report. Which change prevents A's stale write?",
    options: [
      { id: "a", label: "Leases carry an increasing token, and storage rejects older tokens" },
      { id: "b", label: "A checks that it still holds the lease right before each write" },
      { id: "c", label: "Raise the lease TTL to 60 s so that pauses no longer outlast it" },
      { id: "d", label: "Release leases with compare-and-delete instead of a plain delete" },
    ],
    correctId: "a",
    explanation:
      "With fencing tokens, B's lease carries a higher number than A's, the storage remembers the highest token it has accepted, and A's late write with the older token is rejected. Checking the lease before writing still races, because the pause can happen between the check and the write. A longer TTL only makes the overlap rarer, and compare-and-delete protects the lock key, not the data A writes.",
    tags: { level: "senior", skill: "incident", domains: ["architecture", "data"] },
  },
  {
    id: 436,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A feed API pages with `ORDER BY created_at DESC, id DESC LIMIT 20 OFFSET 40`. Because `id` is a unique tie-breaker, page 3 stays correct even if new posts arrive while the user is reading page 2.",
    correct: false,
    explanation:
      "The tie-breaker makes the order total, but `OFFSET` still counts positions from the top. Five new posts push every row down five places, so page 3 repeats the last five items of page 2, and deleted posts cause skips instead. Keyset pagination anchors to the last row seen, `WHERE (created_at, id) < ($lastCreatedAt, $lastId) ORDER BY created_at DESC, id DESC LIMIT 20`, which stays correct as rows arrive and also avoids scanning past deep offsets.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["architecture", "data"] },
  },
  {
    id: 437,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Your public API returns a string field `legacy_price`, and you want clients to move to a new numeric `price` field. Order the steps of a safe removal, first to last.",
    items: [
      { id: "wait", label: "Let the announced deprecation window run out" },
      { id: "add", label: "Start returning `price` alongside `legacy_price`" },
      { id: "remove", label: "Stop returning `legacy_price`" },
      { id: "track", label: "After the announcement, use client version logs to find consumers still on old builds and remind them of the sunset date" },
      { id: "announce", label: "Mark `legacy_price` deprecated, with a published sunset date" },
    ],
    correctOrder: ["add", "announce", "track", "wait", "remove"],
    explanation:
      "Adding a field is safe for clients that ignore fields they don't know, so the replacement ships first and both fields work side by side. Deprecation with a sunset date (in docs and, if you like, `Deprecation` and `Sunset` response headers) only makes sense once there is something to migrate to. Removing or renaming the field is the breaking step, so it comes last, after you have chased the stragglers and the promised window has passed.",
    tags: { level: "lead", skill: "design", domains: ["architecture", "release-engineering"] },
  },
  {
    id: 438,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A notifications API handles 260 million requests a day, and its peak hour carries 4× the average rate. Estimate the peak in requests per second. Round numbers are fine; within ±30% counts.",
    accept: ["≈ 12,000"],
    numeric: { value: 12037, tolerance: 0.3 },
    placeholder: "requests per second",
    explanation:
      "A day has 86,400 seconds, so the average is 260M / 86,400 ≈ 3,000 per second, and the peak is about 4 × 3,000 ≈ 12,000 per second. Rounding a day to 100,000 seconds gives 2,600 × 4 ≈ 10,400, which is still inside the tolerance. Size capacity and autoscaling for the peak, not the daily average, or the system falls over every evening.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 439,
    type: "fill",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "An audit service stores 50 million events a day. Each event takes about 1 KB on disk including indexes, every event is kept on 3 replicas, and events are retained for 2 years. Estimate the total storage in terabytes. Round numbers are fine; within ±30% counts.",
    accept: ["≈ 110 TB"],
    numeric: { value: 109.5, tolerance: 0.3 },
    placeholder: "terabytes",
    explanation:
      "One day is 50M × 1 KB = 50 GB. Two years is about 730 days, so 50 GB × 730 ≈ 36.5 TB, and 3 replicas make it ≈ 110 TB. Forgetting the replication factor (≈ 37 TB) is the usual miss, and it decides whether the data fits on one cluster or needs tiering of old events to cheaper storage.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "data"] },
  },
  {
    id: 440,
    type: "fill",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A checkout API runs on 6 instances. Each instance can handle about 900 requests per second of CPU work and has a database connection pool of 20 connections. Each request runs one query and holds a pooled connection for 40 ms in total. The load balancer handles 20,000 requests per second, and the database can run 8,000 of these queries per second. Estimate the most requests per second the fleet can serve before something saturates. Within ±30% counts.",
    accept: ["≈ 3,000"],
    numeric: { value: 3000, tolerance: 0.3 },
    placeholder: "requests per second",
    explanation:
      "By Little's law, throughput = concurrency / time held, so one pool allows 20 / 0.04 s = 500 requests per second, and 6 instances allow 3,000. That is below CPU (6 × 900 = 5,400), the database (8,000) and the load balancer (20,000), so the pools saturate first and extra requests queue waiting for a connection. The fix is shorter hold time (no slow calls while holding a connection) or bigger pools, as long as the database can take the extra connections.",
    tags: { level: "senior", skill: "measurement", domains: ["architecture", "data"] },
  },
];
