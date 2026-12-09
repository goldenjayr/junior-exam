import type { QuizQuestion } from "../types.ts";

export const devopsQuestions: QuizQuestion[] = [
  {
    id: 365,
    type: "single",
    topic: "devops",
    difficulty: "easy",
    prompt: "Which practice is the core of continuous integration (CI)?",
    options: [
      { id: "a", label: "Merging small changes to main often, each verified by automated tests" },
      { id: "b", label: "Running the full test suite by hand before each monthly release" },
      { id: "c", label: "Keeping long-lived feature branches and merging them all at release time" },
      { id: "d", label: "Deploying every commit straight to production with no checks" },
    ],
    correctId: "a",
    explanation:
      "CI means integrating often, with every change verified automatically, so breakages show up within minutes while the change is small. Long-lived branches defer integration pain, and shipping every commit is continuous deployment, which still relies on CI's checks.",
    illustration: {
      kind: "svg",
      diagram: "ci-cd-pipeline",
      alt: "Commit to build/test to artifact to deploy pipeline",
      caption: "CI is the early automated verification stages",
    },
  },
  {
    id: 366,
    type: "single",
    topic: "devops",
    difficulty: "easy",
    prompt: "What is the difference between continuous delivery and continuous deployment?",
    options: [
      { id: "a", label: "Delivery ships every passing change automatically; deployment waits for a human" },
      { id: "b", label: "Delivery keeps every change releasable; deployment also releases it automatically" },
      { id: "c", label: "Delivery is for backend services; deployment is for frontend apps" },
      { id: "d", label: "Delivery builds container images; deployment builds virtual machine images" },
    ],
    correctId: "b",
    explanation:
      "With continuous delivery, every passing change could go to production, but a person presses the button. With continuous deployment, the pipeline releases it automatically. The first option swaps the two; the others confuse the terms with platforms.",
  },
  {
    id: 367,
    type: "boolean",
    topic: "devops",
    difficulty: "easy",
    prompt:
      "Deploying the image tag `myapp:latest` guarantees production runs exactly the build you tested in staging.",
    correct: false,
    explanation:
      "Tags are mutable: `latest` can be re-pushed between your test and your deploy, and different hosts may pull different builds. Deploy an immutable version tag or, better, the image digest (`myapp@sha256:...`).",
  },
  {
    id: 368,
    type: "order",
    topic: "devops",
    difficulty: "medium",
    prompt: "Order a simple CI/CD flow (first → last).",
    items: [
      { id: "commit", label: "Commit / push" },
      { id: "test", label: "Build, lint & run tests" },
      { id: "artifact", label: "Publish a versioned artifact/image" },
      { id: "deploy", label: "Deploy that exact artifact" },
    ],
    correctOrder: ["commit", "test", "artifact", "deploy"],
    explanation:
      "Only changes that pass verification get published, and the deploy step ships the exact artifact that was published rather than rebuilding it. That way, what runs in production is exactly what was tested.",
    illustration: {
      kind: "svg",
      diagram: "ci-cd-pipeline",
      blankLabels: true,
      alt: "Four unlabeled CI/CD pipeline stages left to right",
      caption: "Match each stage to positions 1→4",
    },
  },
  {
    id: 369,
    type: "single",
    topic: "devops",
    difficulty: "medium",
    prompt: "What is the best reason to put nginx or Caddy in front of a Node app on a single VM?",
    options: [
      { id: "a", label: "It lets Node's single thread run CPU-heavy work in parallel" },
      { id: "b", label: "It can replace the authorization checks inside the app" },
      { id: "c", label: "It handles TLS, serves static files and buffers slow clients" },
      { id: "d", label: "It caches the app's database query results automatically" },
    ],
    correctId: "c",
    explanation:
      "The proxy handles edge work it does well (certificates, static assets, absorbing slow connections) and forwards requests to the app on a private port. It can't see your data model, so authorization stays in the app, and it doesn't change how Node uses the CPU.",
    illustration: {
      kind: "svg",
      diagram: "reverse-proxy",
      alt: "Reverse proxy in front of an app process",
      caption: "Proxy handles the public door",
    },
  },
  {
    id: 370,
    type: "match",
    topic: "devops",
    difficulty: "medium",
    prompt: "Match each on-call question to the signal that answers it best.",
    left: [
      { id: "l1", label: "What exact error and input did request abc123 fail with?" },
      { id: "l2", label: "Has the error rate been above 1% for the last 10 minutes?" },
      { id: "l3", label: "Which downstream call made this checkout request slow?" },
    ],
    right: [
      { id: "r1", label: "Logs" },
      { id: "r2", label: "Metrics" },
      { id: "r3", label: "Traces" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3" },
    explanation:
      "Logs record the details of individual events, metrics are cheap aggregates over time that work well for alerts, and traces show how one request's time splits across services. Correlate them with a shared request or trace id.",
  },
  {
    id: 371,
    type: "single",
    topic: "devops",
    difficulty: "medium",
    prompt: "What makes rollback fast in a blue-green deployment?",
    options: [
      { id: "a", label: "It first sends the new version to a small slice of users" },
      { id: "b", label: "The old version stays running, so rollback is a traffic switch" },
      { id: "c", label: "It replaces instances in small batches, one group at a time" },
      { id: "d", label: "It automatically reverses the release's database migrations" },
    ],
    correctId: "b",
    explanation:
      "Blue-green keeps a complete old environment running next to the new one, so rolling back just points the load balancer back. A small slice of users first is a canary, batch replacement is a rolling deploy, and none of these strategies undoes database changes.",
    illustration: {
      kind: "svg",
      diagram: "blue-green",
      alt: "Load balancer choosing between green and blue environments",
      caption: "LB points at the active color",
    },
  },
  {
    id: 372,
    type: "boolean",
    topic: "devops",
    difficulty: "medium",
    prompt:
      "During a rolling deploy, old and new versions serve traffic at the same time, so API and database changes must work with both versions.",
    correct: true,
    explanation:
      "Instances are replaced in batches, so for a while v1 and v2 handle requests side by side against the same database. A migration or response format that v1 can't handle breaks part of the traffic mid-rollout. That's why schema changes go out in expand-then-contract steps.",
  },
  {
    id: 373,
    type: "single",
    topic: "devops",
    difficulty: "medium",
    prompt:
      "A Kubernetes pod's process is up, but it spends 40 seconds warming a cache after it starts. During that time it should get no traffic from the Service, and it should not be restarted.\n\nWhich probe should fail during the warm-up?",
    options: [
      { id: "a", label: "Liveness probe" },
      { id: "b", label: "Readiness probe" },
      { id: "c", label: "A preStop hook" },
      { id: "d", label: "A longer `terminationGracePeriodSeconds`" },
    ],
    correctId: "b",
    explanation:
      "A failing readiness probe removes the pod from load balancing but leaves it running. A failing liveness probe restarts the container, which can loop forever on a slow warm-up. preStop and the grace period affect shutdown, not startup.",
  },
  {
    id: 374,
    type: "multi",
    topic: "devops",
    difficulty: "medium",
    prompt:
      "Which of these belong in a secret manager or injected environment variables, and NOT committed to the repo? (select all)",
    options: [
      { id: "a", label: "The production database URL, including its password" },
      { id: "b", label: "A Stripe live secret key (`sk_live_...`)" },
      { id: "c", label: "The Stripe publishable key that the browser loads" },
      { id: "d", label: "`.env.example` listing variable names with dummy values" },
      { id: "e", label: "A CI token that can deploy to production" },
    ],
    correctIds: ["a", "b", "e"],
    explanation:
      "Anything that grants access must stay out of git history, which is permanent and widely copied. A publishable key is public by design, and `.env.example` should be committed so people and agents know which variables to set.",
  },
  {
    id: 375,
    type: "single",
    topic: "devops",
    difficulty: "hard",
    prompt:
      "Blue (v1) and green (v2) share one database. Green's release migration drops a column that v1 still reads.\n\nWhat happens?",
    options: [
      { id: "a", label: "Nothing; blue keeps its own copy of the schema" },
      { id: "b", label: "The load balancer sees the mismatch and holds all traffic on green" },
      { id: "c", label: "Blue breaks as soon as the migration runs, so rolling back to blue no longer works" },
      { id: "d", label: "PostgreSQL refuses to drop a column that live queries still use" },
    ],
    correctId: "c",
    explanation:
      "Both colors share the same schema, so the moment the migration runs, v1's queries fail and the instant rollback blue-green promises is gone. Use expand-and-contract: ship v2 without the column dependency first, and drop the column in a later release.",
    illustration: {
      kind: "svg",
      diagram: "blue-green",
      alt: "Two environments behind a load balancer",
      caption: "Shared DB migrations still need care",
    },
  },
  {
    id: 376,
    type: "single",
    topic: "devops",
    difficulty: "medium",
    prompt: "A release passed staging. What should the pipeline deploy to production?",
    options: [
      { id: "a", label: "The same image digest that passed staging, with prod config injected" },
      { id: "b", label: "A fresh build of the same commit with production settings baked in" },
      { id: "c", label: "A fresh build of whatever is at the tip of main right now" },
      { id: "d", label: "Whatever `:latest` resolves to when each production host pulls" },
    ],
    correctId: "a",
    explanation:
      "Promoting the exact tested artifact means production runs what you verified; only environment config differs. Rebuilding, even from the same commit, can pull different dependencies or base images, and `latest` can differ from host to host.",
    illustration: {
      kind: "svg",
      diagram: "ci-cd-pipeline",
      alt: "Artifact stage in a CI/CD pipeline",
      caption: "Ship the artifact you tested",
    },
  },
  {
    id: 377,
    type: "fill",
    topic: "devops",
    difficulty: "medium",
    prompt:
      "Servers that are never patched in place over SSH, but replaced with new instances built from a fresh image, are called _____ infrastructure.",
    accept: ["immutable", "immutable infrastructure"],
    placeholder: "im...",
    explanation:
      "Immutable infrastructure replaces servers instead of changing them, so every server matches a versioned image, configuration drift disappears, and rolling back means redeploying the previous image.",
  },
  {
    id: 378,
    type: "single",
    topic: "devops",
    difficulty: "medium",
    prompt: "Compared with a virtual machine, a container typically:",
    options: [
      { id: "a", label: "Boots its own kernel, so it can run a different kernel than the host" },
      { id: "b", label: "Provides stronger isolation than a VM by default" },
      { id: "c", label: "Starts more slowly, since it must boot a full init system" },
      { id: "d", label: "Shares the host kernel, so it starts faster but isolates less" },
    ],
    correctId: "d",
    explanation:
      "Containers are isolated processes (namespaces plus cgroups) on the host's kernel, so they start in milliseconds. A kernel bug can cross the boundary, which is why untrusted workloads often run in VMs or microVMs. VMs are the ones that boot their own kernel.",
  },
  {
    id: 379,
    type: "multi",
    topic: "devops",
    difficulty: "hard",
    prompt: "Which traits make a good liveness check for a web process? (select all)",
    options: [
      { id: "a", label: "Cheap and fast enough to run every few seconds" },
      { id: "b", label: "Fails only when restarting this process would actually help" },
      { id: "c", label: "Fails whenever the database is unreachable" },
      { id: "d", label: "Runs a full end-to-end checkout flow" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "A failed liveness check restarts the container, so it should detect only local failures like a deadlocked or wedged process. Failing on a database outage restarts every pod at once without fixing anything, and an end-to-end flow is slow, flaky, and depends on other systems.",
  },
  {
    id: 380,
    type: "boolean",
    topic: "devops",
    difficulty: "easy",
    prompt:
      "A Node app listens on `0.0.0.0:3000` (all network interfaces) on a VM with a public IP. nginx runs in front on port 443, and no firewall rule blocks port 3000.\n\nUsers can reach the app only through nginx.",
    correct: false,
    explanation:
      "`0.0.0.0` listens on every interface, so anyone can hit port 3000 directly and bypass nginx's TLS, headers, and rate limits. Bind the app to `127.0.0.1` (or a private interface) and firewall everything except 80/443.",
    illustration: {
      kind: "svg",
      diagram: "reverse-proxy",
      alt: "Public proxy forwarding to an internal app",
      caption: "Intended path: the proxy in front of the app",
    },
  },
];
