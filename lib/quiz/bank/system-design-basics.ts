import type { QuizQuestion } from "../types.ts";

/** System design basics, part 2: fundamentals for junior and mid engineers, judged through small scenarios. */
export const systemDesignBasicsQuestions: QuizQuestion[] = [
  {
    id: 463,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A team moves its API to a new server and updates the DNS `A` record for `api.example.com` at 10:00. The record's TTL (how long resolvers may cache it) was 86,400 seconds, which is 24 hours.\n\nAt 18:00, some users still reach the old server, which is now switched off.\n\nWhat should the team have done?",
    options: [
      { id: "a", label: "Made the DNS change at a quiet hour, such as 03:00" },
      { id: "b", label: "Asked affected users to restart their browsers after the move" },
      { id: "c", label: "Lowered the TTL to about 60 seconds a day before the move" },
      { id: "d", label: "Set a TTL of 0 seconds on the new record right after the move" },
    ],
    correctId: "c",
    explanation:
      "Resolvers, operating systems and browsers may keep the old answer for up to the TTL, here 24 hours from when they fetched it. Lowering the TTL at least one old TTL ahead of the move means cached answers expire within a minute once the record changes; keeping the old server forwarding traffic for a while covers resolvers that ignore short TTLs. A new TTL set after the change doesn't touch answers already cached, a browser restart doesn't clear the ISP's resolver, and the time of day changes nothing about caching.",
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 464,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A shopping-cart service runs in two regions that replicate to each other. It is set to keep accepting writes in both regions during a network partition.\n\nThe link between the regions fails for ten minutes, while both regions stay up.\n\nWhat can a user see during those ten minutes?",
    options: [
      { id: "a", label: "Errors on every cart update until the link is restored" },
      { id: "b", label: "Their phone and laptop show different carts if each is routed to a different region" },
      { id: "c", label: "The same cart everywhere, since replication catches up in milliseconds" },
      { id: "d", label: "Empty carts, since writes made during a partition are always dropped" },
    ],
    correctId: "b",
    explanation:
      "Choosing availability during a partition means each region answers from its own copy, so two devices that reach different regions can see different carts until the link returns and the system reconciles the conflicting writes (for example by merging cart items). Rejecting writes is what a system that favors consistency does on the side that can't reach the other. Nothing replicates while the link is down, and writes made during a partition are kept and reconciled afterwards, not dropped by design.",
    tags: { level: "mid", skill: "concept", domains: ["architecture", "data"] },
  },
  {
    id: 465,
    type: "order",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A service runs on a server in a cloud data center. Order these operations by typical time, fastest first.",
    items: [
      { id: "ssd", label: "A random 4 KB read from a local NVMe SSD" },
      { id: "xcont", label: "A round trip from Europe to the US west coast" },
      { id: "mem", label: "Reading a value from a hash map in process memory" },
      { id: "region", label: "A round trip to a server in another zone (a separate nearby data center) of the same region" },
    ],
    correctOrder: ["mem", "ssd", "region", "xcont"],
    explanation:
      "Rough figures: a memory read is around 100 ns, a random NVMe read tens of microseconds, a round trip to another zone in the same region about 1 ms, and a round trip between continents well over 100 ms. Each step is roughly 10 to 1,000 times slower than the one before. That is why an in-memory cache helps so much, and why a page that makes 20 sequential cross-continent calls takes seconds no matter how fast the servers are.",
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 466,
    type: "boolean",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "An operation is idempotent if repeating it leaves the server in the same state as doing it once.\n\nA client sends `DELETE /files/81`, times out, and sends it again. The first call returned `204 No Content`, and the retry returns `404 Not Found`.\n\nBecause the two responses differ, `DELETE` was not idempotent here.",
    correct: false,
    explanation:
      "Idempotency is about the effect on the server, not the response: after one call or five, file 81 is gone and nothing else changed. HTTP defines `GET`, `PUT` and `DELETE` as idempotent, so retrying them is safe when they are implemented as specified. `POST` is not: retrying `POST /orders` after a timeout can create a second order unless the server deduplicates with an idempotency key.",
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 467,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A signup API returns `500 Internal Server Error` when the submitted email address is malformed.\n\n- The mobile app retries every 5xx response three times.\n- On-call gets paged when the 5xx rate rises.\n\nWhat should change?",
    options: [
      { id: "a", label: "Return a 4xx such as 400 or 422, since the client must fix the input" },
      { id: "b", label: "Return 503 so the app knows to wait a moment and then retry" },
      { id: "c", label: "Keep 500, since the validation check runs on the server" },
      { id: "d", label: "Return 200 with an `error` field so clients never see a failure" },
    ],
    correctId: "a",
    explanation:
      "A 4xx says the request itself is wrong: sending it again gets the same answer, so the client should show the message instead of retrying. A 5xx says the server failed and a retry might work, and it counts toward the server's error rate, so this design retries user typos and pages on-call for them. A 503 invites even more retries, and a 200 with an `error` field hides failures from monitoring, caches and HTTP client libraries.",
    tags: { level: "junior", skill: "spot-the-flaw", domains: ["architecture"] },
  },
  {
    id: 468,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A single-page app's build outputs `index.html` plus bundles with a content hash in their names, such as `app.3f9a1c.js`. After each deploy, some users keep running the old app for hours.\n\nWhich caching headers fix this and keep repeat visits fast?",
    options: [
      { id: "a", label: "Both files: `public, max-age=31536000, immutable`" },
      { id: "b", label: "Both files: `no-store`, so every visit gets fresh copies" },
      { id: "c", label: "`index.html`: `max-age=86400`; bundles: `max-age=600`" },
      { id: "d", label: "`index.html`: `no-cache`; bundles: `max-age=31536000, immutable`" },
    ],
    correctId: "d",
    explanation:
      "A hashed file name changes whenever its contents change, so a cached bundle can never be stale and can be kept for a year. `index.html` keeps the same name and points at the current bundles, so it needs `no-cache`, which means the browser may store it but must check with the server first (a cheap `304` when nothing changed). Caching the HTML for a year or a day is exactly what leaves users on the old app, and `no-store` on everything re-downloads the bundles on every visit.",
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture", "frontend"] },
  },
  {
    id: 469,
    type: "hotspot",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "This Express app runs as three instances behind a round-robin load balancer. Users log in successfully, but then about two out of three requests to `/me` return 401.\n\nClick the line that causes it.",
    code: `import express from "express";
import cookieParser from "cookie-parser";
import { randomUUID } from "node:crypto";

const app = express();
app.use(express.json(), cookieParser());
const sessions = new Map<string, { userId: string }>();

app.post("/login", async (req, res) => {
  const user = await checkPassword(req.body.email, req.body.password);
  if (!user) return res.status(401).json({ error: "invalid_credentials" });
  const sid = randomUUID();
  sessions.set(sid, { userId: user.id });
  res.cookie("sid", sid, { httpOnly: true, secure: true, sameSite: "lax" });
  res.status(204).end();
});

app.get("/me", (req, res) => {
  const session = sessions.get(req.cookies.sid);
  if (!session) return res.status(401).end();
  res.json({ userId: session.userId });
});`,
    regions: [
      { id: "r1", label: "Line 7: session storage", startLine: 7, endLine: 7 },
      { id: "r2", label: "Line 12: session id", startLine: 12, endLine: 12 },
      { id: "r3", label: "Line 14: cookie options", startLine: 14, endLine: 14 },
      { id: "r4", label: "Line 19: session lookup", startLine: 19, endLine: 19 },
    ],
    correctRegionId: "r1",
    explanation:
      "The module-level `Map` lives in one process, so only the instance that handled the login knows the session; the other two return 401. Keep sessions in a shared store such as Redis, keyed by the random id, or put them in a signed (or encrypted) cookie so any instance can check them. Sticky sessions only hide the bug: users still lose their session when an instance restarts or a deploy replaces it. The lookup on line 19 is correct; it just reads from the wrong place.",
    explainIllustration: {
      kind: "svg",
      diagram: "sticky-sessions",
      alt: "Sessions kept in one instance's memory cause random log-outs behind a load balancer; with a shared session store any instance can serve any request",
      caption: "Move session state out of the process",
    },
    tags: { level: "junior", skill: "spot-the-flaw", domains: ["architecture", "authn-authz"] },
  },
  {
    id: 470,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A product page reads from PostgreSQL through a Redis cache.\n\n- Admins edit prices a few times a day.\n- A shown price may be out of date for at most one minute.\n\nWhich cache-aside design fits?",
    options: [
      {
        id: "a",
        label: "Read: on a miss, load the row and cache it with no TTL. Edit: update only the Redis key.",
      },
      {
        id: "b",
        label: "Read: on a miss, load the row and cache it for 60 s. Edit: write the database, then delete the key.",
      },
      {
        id: "c",
        label: "Startup: copy all products into Redis with no TTL. Read: Redis only. Edit: write the database.",
      },
      {
        id: "d",
        label: "Read: always query the database, then save the row to Redis. Edit: write the database.",
      },
    ],
    correctId: "b",
    explanation:
      "Cache-aside means the app checks the cache, falls back to the database on a miss, and fills the cache with a TTL. Deleting the key after the database write makes the next read fetch the new price, and the 60 s TTL caps staleness even if a concurrent read writes an old row back. Updating only Redis loses the edit on eviction, copying everything at startup never picks up edits, and reading the database every time makes the cache pointless.",
    tags: { level: "mid", skill: "concept", domains: ["architecture", "data"] },
  },
  {
    id: 471,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "After a deploy, checkout p99 latency (the time the slowest 1% of requests exceed) jumps from 400 ms to 2.5 s, while the error rate stays flat. Checkout calls four internal services.\n\nWhat is the quickest way to find which call got slow?",
    options: [
      { id: "a", label: "Search the checkout service's logs for lines that contain `error`" },
      { id: "b", label: "Compare average latency per service, since p99 hides the typical case" },
      { id: "c", label: "Open the trace of a slow checkout and see which span takes longest" },
      { id: "d", label: "Turn on debug logging in all four services and read the output" },
    ],
    correctId: "c",
    explanation:
      "Metrics are cheap aggregates that tell you something changed and drive alerts; a trace breaks one request's time into spans across services, so the long span names the culprit. Logs give event detail once you know where to look, but the error rate is flat, so searching for errors finds nothing. Averages hide the slow tail you are chasing, and debug logs on four services are slow to read and don't connect calls across services without a shared trace id.",
    tags: { level: "mid", skill: "concept", domains: ["observability", "architecture"] },
  },
  {
    id: 472,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "An internal API runs on one VM at 85% CPU in business hours. The app is stateless and keeps its data in a managed database.\n\nThe team has two goals:\n\n- Room for twice the traffic\n- Keep serving if a machine dies\n\nWhich plan meets both goals?",
    options: [
      { id: "a", label: "Move to a VM with twice the CPUs and memory" },
      { id: "b", label: "Keep one VM and run a second app process on it" },
      { id: "c", label: "Move to a bigger VM and snapshot its disk nightly" },
      { id: "d", label: "Run three instances behind a load balancer" },
    ],
    correctId: "d",
    explanation:
      "Scaling horizontally adds capacity and removes the single point of failure: with health checks, the load balancer stops sending traffic to an instance that dies and the others carry on. It works here because the app is stateless. A bigger VM (vertical scaling) is simple but still one machine, a second process on the same VM dies with it, and a snapshot helps you rebuild later but doesn't keep anything serving.",
    tags: { level: "junior", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 473,
    type: "boolean",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A load balancer's health check only confirms that each instance accepts a TCP connection on port 3000. One instance's process stays up, but its config failed to load, so it answers every request with a 500.\n\nThe load balancer will stop sending traffic to that instance.",
    correct: false,
    explanation:
      "An open port only proves the process is listening; this broken instance passes the check and keeps receiving its share of traffic. An HTTP check on an endpoint such as `/healthz`, which returns 200 only when this instance is ready to serve, catches it. Keep that endpoint about the instance itself rather than querying shared dependencies, or one database blip can fail every instance at once.",
    tags: { level: "junior", skill: "concept", domains: ["architecture", "observability"] },
  },
  {
    id: 474,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An online store adds caching in three places: browsers, a shared CDN, and an in-memory app cache. Safe means no user sees another user's data and no decision relies on a stale value.\n\nWhich of these choices are safe? (select all)",
    options: [
      { id: "a", label: "Product photos with hashed file names, kept at the CDN and in browsers for a year" },
      { id: "b", label: "`GET /api/account` (the signed-in user's details) cached at the CDN, keyed by URL" },
      { id: "c", label: "The country list for the address form, held in the app cache for an hour" },
      { id: "d", label: "A gift-card balance cached for 10 minutes and used to approve purchases" },
      { id: "e", label: "A user's order history sent with `Cache-Control: private, max-age=30`" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "Safe entries are either the same for everyone (photos, the country list) or kept only in the one user's browser, which is what `private` allows while forbidding shared caches. A CDN keyed by URL serves the first user's account details to everyone who requests the same URL. A balance used to approve money must come from the source of truth, because a 10-minute-old value lets someone spend the same balance twice.",
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture", "security"] },
  },
  {
    id: 475,
    type: "order",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A browser opens `https://shop.example.com/` for the first time today, with nothing cached.\n\nOrder what happens before the HTML arrives (first → last).",
    items: [
      { id: "tls", label: "TLS handshake: the server presents its certificate and keys are agreed" },
      { id: "get", label: "The browser sends `GET /` with its headers" },
      { id: "dns", label: "DNS lookup turns `shop.example.com` into an IP address" },
      { id: "html", label: "The server sends back the HTML response" },
      { id: "tcp", label: "TCP handshake with that IP address on port 443" },
    ],
    correctOrder: ["dns", "tcp", "tls", "get", "html"],
    explanation:
      "Each step needs the one before it: you need an IP to open a TCP connection, a connection to run the TLS handshake, and an encrypted channel before sending the request. This setup costs several round trips, which is why the first request to a host is slower. Later requests reuse the cached DNS answer and the open connection and skip straight to sending the request; HTTP/3 shortens setup further by combining the transport and TLS handshakes over QUIC.",
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 476,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A team promises 99.9% availability for its API, measured over a year. Round numbers are fine; within ±30% counts.\n\nHow many hours of downtime per year does that allow?",
    accept: ["≈ 8.8"],
    numeric: { value: 8.76, tolerance: 0.3 },
    placeholder: "hours",
    explanation:
      "A year has 365 × 24 = 8,760 hours, and 0.1% of that is 8.76 hours, about 8 hours 45 minutes (roughly 43 minutes per 30-day month). At 99.99% the budget drops to about 53 minutes per year. Each extra nine cuts allowed downtime tenfold, which usually means automated failover instead of a person fixing things by hand.",
    tags: { level: "junior", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 477,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Every checkout request needs all three of these to answer, with no fallback, and their failures are independent:\n\n- Checkout API on its own: 99.95%\n- Payments service: 99.9%\n- Inventory service: 99.9%\n\nRoughly what availability should the team expect for checkout?",
    options: [
      { id: "a", label: "About 99.95%, set by the checkout API itself" },
      { id: "b", label: "About 99.9%, set by the weakest dependency" },
      { id: "c", label: "About 99.99%, since three services share the work" },
      { id: "d", label: "About 99.75%, since the three figures multiply" },
    ],
    correctId: "d",
    explanation:
      "Checkout succeeds only when all three are up, so the availabilities multiply: 0.9995 × 0.999 × 0.999 ≈ 0.9975, about 22 hours of downtime a year instead of under 9. The weakest link sets an upper bound, not the result, because each dependency fails at different times. To claw it back, give a dependency a fallback, move it off the request path with a queue, or run it redundantly so one copy failing doesn't fail the call.",
    tags: { level: "mid", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 478,
    type: "fill",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A notification service handles 20 million requests per day. Estimate the average load in requests per second. Round numbers are fine; within ±30% counts.",
    accept: ["≈ 230"],
    numeric: { value: 231.5, tolerance: 0.3 },
    placeholder: "requests per second",
    explanation:
      "A day has 86,400 seconds, so 20,000,000 ÷ 86,400 ≈ 231 requests per second. A quick shortcut is to treat a day as about 100,000 seconds, which gives 200 and slightly undercounts. Traffic is rarely flat, so size capacity for the peak hour, which is often two to several times the average.",
    tags: { level: "junior", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 479,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A social app has 4 million users, and 75% of them upload an avatar. For each avatar it keeps:\n\n- The original, about 400 KB\n- Two resized copies, about 50 KB together\n\nUse 1 GB = 1,000,000 KB. Round numbers are fine; within ±30% counts.\n\nEstimate the total storage in GB.",
    accept: ["≈ 1,350"],
    numeric: { value: 1350, tolerance: 0.3 },
    placeholder: "GB",
    explanation:
      "4,000,000 × 0.75 = 3,000,000 avatars, and each takes 400 + 50 = 450 KB. 3,000,000 × 450 KB = 1,350,000,000 KB, which is 1,350 GB, about 1.35 TB. That size belongs in object storage, which is cheap per GB, with only the object key in the database; any extra copies or old versions you keep add to it.",
    tags: { level: "mid", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 480,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A team is choosing the primary database for an ordering system:\n\n- Placing an order must decrement stock and create the order with its line items, all-or-nothing.\n- Finance runs ad-hoc monthly reports that join orders, products and customers.\n\nWhich choice fits best?",
    options: [
      { id: "a", label: "A document store, saving each order as one document with its items" },
      { id: "b", label: "A key-value store keyed by order id, scanning all keys for reports" },
      { id: "c", label: "A relational database with tables for orders, items and products" },
      { id: "d", label: "A search engine as the main store, since it handles ad-hoc queries" },
    ],
    correctId: "c",
    explanation:
      "Transactions that touch several rows (stock and the order) plus ad-hoc joins for reporting are what relational databases such as PostgreSQL are built for. A document store fits data that is read and written as one self-contained unit by key, such as per-user settings; many now support multi-document transactions, but ad-hoc joins across collections stay awkward. A key-value store can't run reports without scanning everything, and a search engine isn't built to be the transactional source of truth.",
    tags: { level: "mid", skill: "tradeoff", domains: ["data", "architecture"] },
  },
  {
    id: 481,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An `events` table in PostgreSQL takes 3,000 inserts per second. Its only read is the dashboard query below. A teammate wants to add indexes on six other columns, just in case.\n\nWhich statements are true? (select all)\n\n```sql\nWHERE account_id = $1 ORDER BY created_at DESC LIMIT 50\n```",
    options: [
      { id: "a", label: "Every extra index adds work to each insert, since it must be updated too" },
      { id: "b", label: "Indexes that no query uses cost nothing, since the planner ignores them" },
      { id: "c", label: "An index on `(account_id, created_at)` lets the dashboard avoid a full scan" },
      { id: "d", label: "Each index takes its own disk space and competes for memory with the table" },
      { id: "e", label: "More indexes make inserts faster, because rows are stored already sorted" },
    ],
    correctIds: ["a", "c", "d"],
    explanation:
      "An index buys fast lookups: the composite index finds one account's rows already in `created_at` order and stops after 50, instead of reading and sorting the whole table. It costs a write to every index on each insert and its own disk and cache space, and the planner ignoring an index for reads doesn't spare it that upkeep. Inserts never get faster from indexes; on a write-heavy table, add only the ones a real query needs.",
    explainIllustration: {
      kind: "svg",
      diagram: "index-vs-seqscan",
      alt: "An index scan walks the tree and reads only matching rows in order; a sequential scan reads every row and then sorts",
      caption: "The right index skips the scan and the sort",
    },
    tags: { level: "mid", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 482,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A team's PostgreSQL primary streams changes to a read replica in another zone, so the team skips separate backups.\n\nIf someone runs `DELETE FROM orders` without a `WHERE` clause, they can recover the rows from the replica.",
    correct: false,
    explanation:
      "The replica applies the same `DELETE` within seconds, because copying every change is its job. A replica protects against losing a machine and can take read load; it does not protect against bad writes, bugs or ransomware. That needs backups with point-in-time recovery (a base backup plus archived WAL) that can restore to just before the mistake, and restores that are tested regularly.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["data"] },
  },
  {
    id: 483,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "When a customer places an order, the order service must:\n\n- Charge the card. The confirmation screen must say whether payment went through.\n- Award loyalty points. These may show up a minute later.\n\nHow should the order service call the payment and loyalty services?",
    options: [
      { id: "a", label: "Call payment synchronously and put the loyalty update on a queue" },
      { id: "b", label: "Call both synchronously and wait for both before responding" },
      { id: "c", label: "Put both on a queue and show \"Order received\" straight away" },
      { id: "d", label: "Call loyalty synchronously and put the payment charge on a queue" },
    ],
    correctId: "a",
    explanation:
      "Call synchronously when the response depends on the result, and use a queue when the work can finish later. The screen needs the payment outcome, so that call stays on the request path; the loyalty update goes to a queue, the user sees the confirmation at once, and a worker retries if loyalty is down. Calling both synchronously makes orders slower and fail whenever loyalty fails, and queueing the payment means the screen can't report the payment result.",
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture", "queues-async"] },
  },
  {
    id: 484,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "You review a draft REST API for a public orders service. Which items should you flag as problems? (select all)",
    options: [
      { id: "a", label: "`GET /getOrder?id=42` fetches a single order" },
      { id: "b", label: "`GET /v1/orders?limit=50&cursor=...` returns a `nextCursor`" },
      { id: "c", label: "`GET /orders` returns every order in one response" },
      { id: "d", label: "Errors share one shape, `{ error: { code, message } }`, with a matching status" },
      { id: "e", label: "Some failures return 200 with `{ ok: false }`, others return 4xx codes" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "Paths name resources and the method says what to do, so one order is `GET /orders/42`, not a verb in the path. An unbounded list grows until it times out, so lists need a limit and a cursor or page, as in the `/v1/orders` example, whose version prefix also leaves room for a `/v2` if a breaking change ever comes. Errors should use one shape and a status that matches; mixing 200-with-`ok: false` and real 4xx codes forces every client to check both.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["architecture"] },
  },
  {
    id: 485,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Match each feature to the simplest transport that meets its needs.",
    left: [
      { id: "l1", label: "An order-status page where an update up to a minute late is fine" },
      { id: "l2", label: "A shared whiteboard sending cursor moves both ways many times a second" },
      { id: "l3", label: "A browser tab showing a one-way feed of server notifications as they happen" },
    ],
    right: [
      { id: "r1", label: "Polling on an interval" },
      { id: "r2", label: "WebSocket" },
      { id: "r3", label: "Server-Sent Events" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3" },
    explanation:
      "Polling is ordinary HTTP and fine when some delay is acceptable. Server-Sent Events keep one HTTP response open for a one-way server-to-browser stream, and the browser's `EventSource` reconnects on its own. A WebSocket is a two-way channel with little per-message overhead, which a whiteboard's constant traffic in both directions needs. Long polling, where the server holds each request until it has data, is the fallback when streaming connections are blocked.",
    tags: { level: "mid", skill: "tradeoff", domains: ["realtime", "architecture"] },
  },
  {
    id: 486,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A document app writes each upload to `./uploads` on the app server's disk and saves the path in the database. After scaling to three instances behind a load balancer:\n\n- Some downloads return 404.\n- Files disappear when a deploy replaces the instances.\n\nWhat is the standard fix?",
    options: [
      { id: "a", label: "Enable sticky sessions so users reach the instance with their files" },
      { id: "b", label: "Save each file in a `bytea` column next to its metadata in PostgreSQL" },
      { id: "c", label: "Copy new uploads to every instance's disk with a scheduled sync job" },
      { id: "d", label: "Put files in object storage and keep only the object key in the database" },
    ],
    correctId: "d",
    explanation:
      "Object storage is shared by every instance, survives deploys, is cheap per GB, and can serve downloads directly through signed URLs. Sticky sessions break as soon as another user opens the file or the instance is replaced. Large files in the main database bloat it, its backups and its memory use, and a sync job leaves gaps between runs and still loses files on instances that die before syncing.",
    tags: { level: "junior", skill: "tradeoff", domains: ["architecture", "data"] },
  },
];
