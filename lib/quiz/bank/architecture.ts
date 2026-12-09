import type { QuizQuestion } from "../types.ts";

export const architectureQuestions: QuizQuestion[] = [
  {
    id: 331,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "The highlighted box sits in the live request path:\n- It forwards each incoming HTTP request to one of App 1–3.\n- It stops sending traffic to an instance that fails its health check.\n\nWhat is the highlighted box?",
    options: [
      { id: "a", label: "Load balancer" },
      { id: "b", label: "Message queue" },
      { id: "c", label: "Database connection pooler" },
      { id: "d", label: "Service registry" },
    ],
    correctId: "a",
    explanation:
      "A load balancer spreads live requests across healthy instances. A queue holds async work for consumers to pull rather than routing request/response traffic. A connection pooler sits between the apps and the database, and a service registry only tells callers where instances are; it doesn't forward traffic.",
    illustration: {
      kind: "svg",
      diagram: "load-balancer",
      blankFocus: true,
      alt: "Clients connect through a highlighted middle box that sends requests to App 1–2 and skips an unhealthy App 3",
      caption: "What is the highlighted box?",
    },
  },
  {
    id: 332,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt: "Which job is usually done once at the reverse proxy instead of inside every app process?",
    options: [
      { id: "a", label: "Terminating TLS and forwarding plain HTTP to upstream apps" },
      { id: "b", label: "Validating business rules such as \"order total must be positive\"" },
      { id: "c", label: "Running database migrations before each request" },
      { id: "d", label: "Checking whether a user may edit a given record" },
    ],
    correctId: "a",
    explanation:
      "Edge concerns like TLS, compression, and routing belong in the proxy, so every app instance doesn't have to handle them. Business rules and per-record authorization need application data and must stay in the app, and migrations run at deploy time, not per request.",
    illustration: {
      kind: "svg",
      diagram: "reverse-proxy",
      alt: "Internet traffic hits a reverse proxy that forwards to an app process",
      caption: "Reverse proxy sits in front of the app",
    },
  },
  {
    id: 333,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Putting a CDN in front of `GET /api/me` (which returns the signed-in user's profile) is safe if the response sends `Cache-Control: public, max-age=60`.",
    correct: false,
    explanation:
      "`public` lets shared caches store the response and serve it to anyone requesting the same URL, so one user's profile leaks to others for 60 seconds. Per-user responses need `private` or `no-store`, or a cache key that really includes the user.",
  },
  {
    id: 334,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A very popular CDN object expires, and thousands of requests miss at the same moment, all heading for the origin. What protects the origin best?",
    options: [
      { id: "a", label: "Lower the TTL so the object refreshes more often" },
      { id: "b", label: "Collapse concurrent misses into one origin fetch" },
      { id: "c", label: "Purge the whole CDN cache so every edge starts from a clean state" },
      { id: "d", label: "Add more CDN edge locations close to users" },
    ],
    correctId: "b",
    explanation:
      "This is a cache stampede. Request coalescing sends one fetch to the origin while other requests wait, and stale-while-revalidate serves the old copy during the refresh. A shorter TTL or a full purge causes more misses, not fewer.",
    illustration: {
      kind: "svg",
      diagram: "cdn-origin",
      alt: "Users hit a CDN which fetches from an origin on miss",
      caption: "CDN miss falls through to origin",
    },
  },
  {
    id: 335,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt: "In a typical production web stack, what occupies the highlighted hop?",
    options: [
      { id: "a", label: "Reverse proxy / edge layer" },
      { id: "b", label: "Message queue" },
      { id: "c", label: "Read replica" },
      { id: "d", label: "Database connection pooler" },
    ],
    correctId: "a",
    explanation:
      "Synchronous HTTP traffic usually passes through an edge or reverse-proxy layer (TLS, routing, load balancing) before the app. A read replica and a connection pooler sit between the app and the database, and a queue carries async work off the request path.",
    illustration: {
      kind: "svg",
      diagram: "request-path",
      blankFocus: true,
      alt: "Request hops from client through a highlighted middle box to app and database",
      caption: "What sits in the highlighted hop?",
    },
  },
  {
    id: 336,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt: "You scale a web app from 1 instance to 4 behind a load balancer. Which statements are true? (select all)",
    options: [
      { id: "a", label: "The app tier can now handle more concurrent requests" },
      { id: "b", label: "Losing one instance no longer takes the whole app down" },
      { id: "c", label: "Sessions or caches held in process memory must move to a shared store" },
      { id: "d", label: "The single primary database can now handle more writes" },
      { id: "e", label: "Files written to an instance's local disk are visible to every instance" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "More instances add app capacity and redundancy, but anything kept on one instance (memory, local disk) is invisible to the others, so state must move to Redis, the database, or object storage. The database still has one primary, so write capacity doesn't change; the bottleneck usually moves there next.",
  },
  {
    id: 337,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "Your single PostgreSQL primary is CPU-bound at peak. Which option is vertical scaling?",
    options: [
      { id: "a", label: "Move it to a larger instance with more CPU and RAM" },
      { id: "b", label: "Add read replicas and send read queries to them" },
      { id: "c", label: "Shard the data by tenant across several primaries" },
      { id: "d", label: "Add more app servers behind the load balancer" },
    ],
    correctId: "a",
    explanation:
      "Vertical means a bigger machine: no code changes, but there is a hardware ceiling and usually a brief failover or restart. Replicas and sharding add machines (horizontal), and more app servers leave the database bottleneck where it is.",
  },
  {
    id: 338,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Match each database-scaling technique to what it does.",
    left: [
      { id: "l1", label: "Read replica" },
      { id: "l2", label: "Connection pooler (e.g. PgBouncer)" },
      { id: "l3", label: "Sharding" },
      { id: "l4", label: "Cache in front of the DB (e.g. Redis)" },
    ],
    right: [
      { id: "r1", label: "Serves read queries from a copy that may lag the primary" },
      { id: "r2", label: "Lets many app connections share a few database connections" },
      { id: "r3", label: "Splits writes across several primaries by a key" },
      { id: "r4", label: "Keeps hot computed results in memory with a TTL" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3", l4: "r4" },
    explanation:
      "Each technique solves a different bottleneck: replicas take read load (but can serve stale reads), poolers fix connection exhaustion, sharding is the main way to add write capacity, and caches skip the database for hot data. Measure which bottleneck you actually have before choosing.",
  },
  {
    id: 339,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Order these hops for a typical web request (first → last).",
    items: [
      { id: "client", label: "Client" },
      { id: "proxy", label: "Reverse proxy / edge" },
      { id: "app", label: "Application server" },
      { id: "db", label: "Database" },
    ],
    correctOrder: ["client", "proxy", "app", "db"],
    explanation:
      "The edge terminates TLS and routes to an app instance, and only the app talks to the database. Clients never connect to the database directly, because it would expose credentials and skip authorization.",
    illustration: {
      kind: "svg",
      diagram: "request-path",
      blankLabels: true,
      alt: "Four unlabeled hops connected left to right",
      caption: "Match each hop name to positions 1→4",
    },
  },
  {
    id: 340,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A product page is cached in three places:\n- In the browser (`Cache-Control: max-age=3600`)\n- At the CDN\n- In Redis, by the app\n\nAn admin fixes a wrong price, and the app deletes the Redis key.\n\nWhat do some users see next?",
    options: [
      { id: "a", label: "The new price everywhere, since deleting the app cache clears the others" },
      { id: "b", label: "The old price, until their browser or CDN copy expires or is purged" },
      { id: "c", label: "An error page, because the Redis entry is now missing" },
      { id: "d", label: "The new price, because browsers revalidate every request" },
    ],
    correctId: "b",
    explanation:
      "Each cache layer expires independently. Deleting the Redis key only fixes requests that reach the app, while the CDN and browsers keep serving their copies until the TTL ends or the CDN is purged. A Redis miss just falls through to the database.",
    illustration: {
      kind: "svg",
      diagram: "cache-layers",
      alt: "Browser, CDN, app, and DB cache layers",
      caption: "Caches can exist at multiple layers",
    },
  },
  {
    id: 341,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "If app instances keep login sessions in process memory, a round-robin load balancer without sticky sessions will make users look randomly logged out.",
    correct: true,
    explanation:
      "Each request can land on an instance that never saw the login. Sticky sessions hide the problem, but users still lose their session when that instance dies or a deploy runs. Storing sessions in a shared store (or a signed cookie) makes any instance able to serve any request.",
  },
  {
    id: 342,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "The load balancer's health check calls `/health`, which runs a query against the shared database. The database has a 30-second blip. What happens?",
    options: [
      { id: "a", label: "Only the instance that saw the error is removed; the rest keep serving" },
      { id: "b", label: "The load balancer retries the health query on another instance" },
      { id: "c", label: "Every instance fails at once and is pulled, causing a full outage" },
      { id: "d", label: "Nothing changes, because health checks ignore database errors" },
    ],
    correctId: "c",
    explanation:
      "A shared dependency fails every check at the same time, so the load balancer removes the whole pool and a brief database blip becomes a total outage that can also be slow to recover. Load-balancer checks should report whether this instance can serve; watch dependencies with metrics and alerts instead.",
    illustration: {
      kind: "svg",
      diagram: "load-balancer",
      alt: "Load balancer in front of multiple app instances",
      caption: "Only healthy instances should receive traffic",
    },
  },
  {
    id: 343,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A 6-person team is starting a product whose domain boundaries are still unclear. Someone proposes splitting it into 8 microservices.\n\nWhat is the strongest argument for a modular monolith first?",
    options: [
      { id: "a", label: "A monolith can scale each feature independently of the others" },
      { id: "b", label: "It avoids network calls between services and keeping data consistent across them" },
      { id: "c", label: "A monolith lets each team deploy on its own schedule without coordination" },
      { id: "d", label: "A monolith removes the need for a database migration strategy" },
    ],
    correctId: "b",
    explanation:
      "Microservices add network failures, distributed transactions, and many deploys to operate. That cost pays off only once boundaries and team ownership are stable. Independent scaling and independent deploys are benefits of services, not of a monolith.",
  },
  {
    id: 344,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "CAP theorem: during a network partition, a distributed data store must give up either consistency or ____.",
    accept: ["availability", "availability."],
    placeholder: "one word",
    explanation:
      "When nodes can't reach each other, a node must either refuse requests (staying consistent, giving up availability) or answer with possibly stale data (staying available, giving up consistency). With no partition, the trade-off becomes latency versus consistency (PACELC).",
  },
  {
    id: 345,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "The app uses cache-aside. When it updates a row, it writes the database and then deletes the cache key.\n\nAt the same time, this happens:\n- A reader misses the cache and reads the OLD row from the database.\n- The app writes the new row and deletes the cache key.\n- The reader then writes the OLD row into the cache.\n\nWhat is the result?",
    options: [
      { id: "a", label: "The reader's cache write fails, because the key was just deleted" },
      { id: "b", label: "The database rolls back the update to match the cache" },
      { id: "c", label: "Nothing; deleting the key guarantees the next read is fresh" },
      { id: "d", label: "The stale value stays cached until its TTL expires" },
    ],
    correctId: "d",
    explanation:
      "Delete-on-write has this race window, so a cache entry with no TTL can stay stale forever. Always set a TTL, and for hot keys use versioned keys or a delayed second delete. The cache doesn't coordinate with the database or reject writes for deleted keys.",
    illustration: {
      kind: "svg",
      diagram: "cache-layers",
      alt: "Multiple cache layers that can serve stale data",
      caption: "Every layer needs a freshness strategy",
    },
  },
  {
    id: 346,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "For `POST /signup`, which steps are good candidates to move off the request path into a background queue? (select all)",
    options: [
      { id: "a", label: "Send the welcome email" },
      { id: "b", label: "Insert the user row" },
      { id: "c", label: "Sync the new user to the CRM" },
      { id: "d", label: "Check that the email isn't already taken" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Anything the response doesn't depend on, and that can retry safely, belongs in a queue, so a slow email provider or CRM can't slow or fail signup. Creating the user and enforcing uniqueness decide what the response says, so they must finish before it is sent.",
  },
  {
    id: 347,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A client times out on `POST /payments` and retries. The first request actually succeeded. What reliably prevents a double charge?",
    options: [
      { id: "a", label: "Retry with exponential backoff and jitter" },
      { id: "b", label: "Change the endpoint's method from POST to PUT" },
      { id: "c", label: "Reject any payment with the same amount from that user within a minute" },
      { id: "d", label: "An idempotency key stored with the result and replayed on repeats" },
    ],
    correctId: "d",
    explanation:
      "The client sends a unique key per logical payment. The server records it atomically with the payment (a unique constraint) and returns the saved result when the key repeats. Backoff only spaces retries out, a method name doesn't make the handler idempotent, and amount matching blocks real repeat purchases while still racing.",
  },
  {
    id: 348,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Each proxy appends the address it received a request from to the `X-Forwarded-For` header.\n\nBehind a reverse proxy, the app can safely rate-limit by the leftmost `X-Forwarded-For` value, since that is the real client IP.",
    correct: false,
    explanation:
      "Clients can send their own `X-Forwarded-For`, and proxies append to it, so the leftmost value is attacker-controlled. Trust only the entries added by your own proxies (for example Express's `trust proxy` set to their exact hop count), and make sure the app can't be reached except through them.",
    illustration: {
      kind: "svg",
      diagram: "reverse-proxy",
      alt: "Reverse proxy facing the internet with apps behind it",
      caption: "Proxy in front, apps behind",
    },
  },
];
