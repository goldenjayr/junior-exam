import type { QuizQuestion } from "../types.ts";
import type { QuizDiagramKey } from "../diagram-keys.ts";

/**
 * Set: "Data-Intensive Design" (ids 587–640).
 * Covers the ideas in "Designing Data-Intensive Applications" (Kleppmann) as taught in the
 * "11 lessons" system-design walkthrough: the one picture, reliable/scalable/maintainable, why
 * systems break, safe rollouts, scale out, SQL vs NoSQL, transactions, indexes, LSM vs B-tree,
 * special databases, and how services talk. Written in our own words.
 */
const sd = (diagram: QuizDiagramKey, alt: string, caption: string) => ({
  kind: "svg" as const,
  diagram,
  alt,
  caption,
});

export const dataIntensiveQuestions: QuizQuestion[] = [
  // ───── Lesson 1–2: the picture, and the three goals ─────
  {
    id: 587,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "Your app is one app server talking to one database. In a design review someone asks: \"What happens if this server dies?\"\n\nWhich reply is a design answer that keeps users served while that server is down?",
    options: [
      { id: "b", label: "Buy a much more powerful server, so it is less likely to die" },
      { id: "c", label: "Back up the server's disk every night so it can be rebuilt" },
      { id: "d", label: "Add alerts that page an engineer the moment it stops responding" },
      { id: "a", label: "Run a second copy behind a load balancer so the other keeps serving" },
    ],
    correctId: "a",
    explanation:
      "Every system starts as the same picture: a user, an app server, a database. System design is what you add on top for three things: the data, how it flows, and what happens when a part fails. A single server is a single point of failure, so a design answer adds redundancy (a second copy plus something that spreads traffic and notices a dead one). A bigger server is still one server, backups help you recover but not keep serving, and alerts tell a human sooner but do not keep users served in the meantime. All of these are useful, but none of them changes the shape of the system.",
    explainIllustration: sd("system-picture", "User, app server and database, with optional cache, search and queue added on the side", "Start with this picture; add pieces only when the problem asks"),
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 588,
    type: "match",
    topic: "architecture",
    difficulty: "easy",
    prompt: "Match each of the three goals of a data system to the question it answers.",
    left: [
      { id: "rel", label: "Reliable" },
      { id: "sca", label: "Scalable" },
      { id: "mai", label: "Maintainable" },
    ],
    right: [
      { id: "r1", label: "Does it keep working when a disk dies or a server crashes?" },
      { id: "r2", label: "Can it still cope when users grow from 100 to 12 million?" },
      { id: "r3", label: "Can a new engineer, or an AI agent, change it safely?" },
    ],
    pairs: { rel: "r1", sca: "r2", mai: "r3" },
    explanation:
      "Reliable means it keeps doing the right thing even when something goes wrong. Scalable means it copes with more load (users, data, traffic). Maintainable means people can understand, operate and change it over the years. These three pull against each other, so the useful habit is to ask of every design choice: which of the three does it help, and which does it hurt?",
    explainIllustration: sd("three-goals", "A triangle with reliable, scalable and maintainable at the corners", "Every design choice pulls on at least one corner"),
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 589,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Traffic doubled, so a teammate adds 10 more app servers. Latency is fine again.\n\nWhich statement about the three goals (reliable, scalable, maintainable) is most accurate?",
    options: [
      { id: "b", label: "It improves scalability, reliability and maintainability about equally" },
      { id: "a", label: "It helps scalability, but adds more parts that can break and more to operate" },
      { id: "c", label: "It only changes the monthly cost, not any of the three goals" },
      { id: "d", label: "It makes the system less scalable, because servers must now coordinate" },
    ],
    correctId: "a",
    explanation:
      "More servers raise the load you can carry (scalability), but they add parts that can fail (a slow one, a half-broken one) and more machines to deploy, monitor and debug. That is the trade-off behind almost every design call: a gain on one goal usually costs something on another. It is not free, and it does not make scaling worse; it moves the cost into reliability and maintainability.",
    explainIllustration: sd("three-goals", "A triangle with reliable, scalable and maintainable at the corners", "Adding servers helps one corner and strains two"),
    tags: { level: "junior", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 590,
    type: "boolean",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "True or false: a reliable system is one where no component ever has a fault.",
    correct: false,
    explanation:
      "False. A fault is one part drifting from its spec (a disk dies, a process crashes, a bad config lands); a failure is when the whole system stops serving users. Faults are certain at scale, so the goal is fault tolerance: design so a single fault does not turn into a failure. Trying to prevent every fault is both impossible and the wrong target.",
    tags: { level: "mid", skill: "concept", domains: ["architecture"] },
  },

  // ───── Lesson 3: why systems break ─────
  {
    id: 591,
    type: "multi",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "Studies of big outages keep finding the same families of causes. Which of these are real, common causes? (select all)",
    options: [
      { id: "a", label: "Hardware: a disk dies, power drops, a cable is cut" },
      { id: "b", label: "Software: a latent bug that one rare input finally triggers" },
      { id: "c", label: "People: a typo in a config change pushed to everyone" },
      { id: "d", label: "Having too many automated tests" },
      { id: "e", label: "Putting an index on a column that is searched often" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Hardware faults, software bugs and human mistakes are the three families. Large studies of internet services found that people (mostly config changes) were the top cause of outages, which is why safe rollouts matter so much. A fourth is now common: AI-written code that looks right but is not. More tests and sensible indexes do not cause outages.",
    tags: { level: "junior", skill: "incident", domains: ["incident-response", "architecture"] },
  },
  {
    id: 592,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A major cloud outage was traced to a hidden race condition that wiped a DNS record for a key database service, and much of the platform that depended on it fell over for hours.\n\nWhat is a race condition?",
    options: [
      { id: "a", label: "Two processes use shared state at overlapping times, and the result depends on who happens to go first" },
      { id: "b", label: "A server running so slowly that requests time out" },
      { id: "c", label: "A deployment that rolls out faster than monitoring can follow" },
      { id: "d", label: "Two services using different versions of the same API" },
    ],
    correctId: "a",
    explanation:
      "A race condition is a bug in the timing: two actors read and write the same thing at overlapping moments, and the outcome changes with the order they happen to run in. It hides for months because the bad timing is rare, then shows up under real load. The other options describe slowness, rollout speed and version skew, which are separate problems.",
    tags: { level: "mid", skill: "concept", domains: ["incident-response", "data"] },
  },

  // ───── Lesson 4: ship without breaking production ─────
  {
    id: 593,
    type: "order",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "Put a safe release of a risky change in order, first to last.",
    items: [
      { id: "stg", label: "Test the change in a staging copy of production" },
      { id: "five", label: "Release to 5% of users" },
      { id: "watch", label: "Watch error rates and latency at 5%; roll back if they jump" },
      { id: "mid", label: "Widen to 20%, then 50%, watching at each step" },
      { id: "all", label: "Release to everyone" },
    ],
    correctOrder: ["stg", "five", "watch", "mid", "all"],
    explanation:
      "Staging catches a bad config before real users see it. A gradual rollout limits the damage if something slips through: only 5% are affected, and you can see it in the numbers. Monitoring is what tells you whether to continue, and a fast rollback is the escape hatch at every step. Releasing to everyone is the last step, not the first.",
    explainIllustration: sd("gradual-rollout", "Staging, then 5, 20, 50 and 100 percent, with a monitoring check and rollback at each step", "Widen only while the numbers stay healthy"),
    tags: { level: "junior", skill: "convention", domains: ["release-engineering", "ci-cd"] },
  },
  {
    id: 594,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A security vendor shipped one faulty update to every customer machine at nearly the same moment, and millions of Windows computers crashed. Afterwards the vendor said it would release updates in stages, starting with a small test group.\n\nWhy does a staged release limit this kind of damage?",
    options: [
      { id: "b", label: "Staged updates are split into smaller files, so each one contains fewer bugs" },
      { id: "c", label: "It lets the vendor spend less time testing, since any problem will show up in the first group anyway" },
      { id: "a", label: "A bad update reaches only a small group first, so it can be noticed and stopped" },
      { id: "d", label: "It makes each machine apply the update faster and more safely" },
    ],
    correctId: "a",
    explanation:
      "Blast radius is the point. Whatever testing you do, some bad changes will get through, so make sure the first victims are few (a small test group, 5% of users) and that you can see the problem and stop before widening. The size of the files, the speed of applying them and the amount of testing are not what a staged rollout changes.",
    tags: { level: "mid", skill: "incident", domains: ["release-engineering", "incident-response"] },
  },
  {
    id: 595,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "You let an AI coding agent build a feature, and you want its changes to pass the same gates as any human change. Which belong in that set of gates? (select all)",
    options: [
      { id: "a", label: "A staging environment that mirrors production" },
      { id: "b", label: "A gradual rollout to a small share of users first" },
      { id: "c", label: "A fast, one-step rollback to the previous version" },
      { id: "d", label: "Monitoring: logs and metrics that show a problem before users report it" },
      { id: "e", label: "Skipping staging when the change is small" },
      { id: "f", label: "Muting alerts during the release to reduce noise" },
    ],
    correctIds: ["a", "b", "c", "d"],
    explanation:
      "Staging, gradual rollout, fast rollback and monitoring work as a set: staging catches what you can predict, the gradual rollout limits what you cannot, monitoring tells you which one you are in, and rollback is the way out. Small changes cause big outages too (a one-line config typo), so skipping staging is the wrong habit, and muting alerts during a release removes exactly the signal you are relying on.",
    explainIllustration: sd("gradual-rollout", "Staging, then 5, 20, 50 and 100 percent, with a monitoring check and rollback at each step", "Same gates for human and AI-written changes"),
    tags: { level: "mid", skill: "convention", domains: ["release-engineering", "observability", "agentic-workflow"] },
  },

  // ───── Lesson 5: scale out, not up ─────
  {
    id: 596,
    type: "boolean",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "True or false: you can keep buying a bigger single server (more CPU and memory), so scaling up alone is enough forever.",
    correct: false,
    explanation:
      "False. Scaling up works for a while and is the simplest first step, but one machine always hits a ceiling (the biggest box you can buy, or the price curve going vertical), and it is still a single point of failure. Scaling out, which means many smaller servers behind a load balancer, has no hard ceiling and survives the loss of one server, at the cost of more coordination.",
    tags: { level: "junior", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 597,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A team moves from one server to fifty smaller ones behind a load balancer. Compared with one computer, what is the new kind of problem they must now handle?",
    options: [
      { id: "b", label: "Every request is now guaranteed to be slower, because it crosses a load balancer" },
      { id: "a", label: "Parts must coordinate: one may get more traffic than the rest, or be up but half-working" },
      { id: "c", label: "The database can no longer be shared by several app servers" },
      { id: "d", label: "The code must be rewritten in a different language to run on many machines" },
    ],
    correctId: "a",
    explanation:
      "One computer is simple: it works or it does not. Fifty computers can be partly broken, unevenly loaded, or disagree with each other, and the system has to cope with all of that. That coordination cost is the real price of scaling out. The load balancer adds only a small hop and is not the new kind of problem, many app servers can share one database (that is the usual setup), and no language change is needed.",
    explainIllustration: sd("scaling-levels", "Three levels of scaling, from one server to replicas, shards, cache and queues", "More boxes, more things that can go wrong"),
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 598,
    type: "order",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Order the levels of a growing system, from the first thing you build to the last thing you add as traffic demands it.",
    items: [
      { id: "l1", label: "One app server and one database" },
      { id: "l2", label: "A load balancer in front of several app servers" },
      { id: "l3", label: "Read replicas for the database" },
      { id: "l4", label: "Shards that split the data across several databases" },
    ],
    correctOrder: ["l1", "l2", "l3", "l4"],
    explanation:
      "Each level solves a bottleneck the previous one hit: more app servers when one cannot keep up, read replicas when reads overload the main database, and shards when the data or write load no longer fits on one machine. Sharding is the biggest step, so it comes last. Caches and queues can join at any level, whenever hot data or slow work shows up. Each step also adds coordination cost, so add it when the traffic asks for it, not before.",
    explainIllustration: sd("scaling-levels", "Three levels of scaling, from one server to replicas, shards, cache and queues", "Climb one level at a time"),
    tags: { level: "junior", skill: "design", domains: ["architecture"] },
  },
  {
    id: 599,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "You ask an AI agent to design the backend for a new app that has 100 users. It proposes sharded databases, read replicas, a Kafka cluster and three microservices.\n\nWhat is the best response?",
    options: [
      { id: "b", label: "Accept it; designing for scale up front saves rework later" },
      { id: "c", label: "Keep the replicas and shards, but drop the Kafka cluster and the extra services" },
      { id: "d", label: "Ask it to add a cache in front of everything as well, to be safe" },
      { id: "a", label: "Start with one app server and one database; add each level when traffic needs it" },
    ],
    correctId: "a",
    explanation:
      "Every extra part is more to run, debug and pay for, and 100 users do not need any of it. The basic picture, one app server and one database, will carry you far, and you can add a load balancer, replicas, caches and queues as the numbers justify them. Designing for 10x current load with a known path to 100x is sensible; designing for a million users on day one is how small teams get stuck.",
    tags: { level: "junior", skill: "tradeoff", domains: ["architecture", "agentic-workflow"] },
  },

  // ───── Lesson 6: SQL or NoSQL ─────
  {
    id: 600,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "You store each user's profile as a single document, and each document embeds a copy of the names of that user's 100 friends so the profile page loads in one read.\n\nOne friend changes their name. What is the problem?",
    options: [
      { id: "a", label: "The name is copied into many documents, and any copy that is missed stays stale" },
      { id: "b", label: "Each profile document is now too big to read in a single request" },
      { id: "c", label: "The profile page now needs a join to show the names" },
      { id: "d", label: "The database can no longer tell which documents belong to which user" },
    ],
    correctId: "a",
    explanation:
      "Copying data into many places (denormalizing) makes reads fast but moves the cost to writes: one change must touch every copy, and a missed copy means different pages disagree. A relational database stores each person once with an id and links people through a separate friendships table, so a name change is one update that shows up everywhere through a join. In the copied design no join is needed on read (that is the point), and 100 short names do not make a document too big; the issue is the duplication.",
    explainIllustration: sd("doc-vs-relational", "A JSON document with copied friend names beside people and friendships tables linked by id", "Copy for fast reads, or store once and join"),
    tags: { level: "mid", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 601,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "You are building a ticketing system. Events, venues, seats, customers and orders are all linked to each other, and a seat must never be sold twice.\n\nWhich starting point fits best?",
    options: [
      { id: "b", label: "A document database, storing each order as one big JSON document" },
      { id: "a", label: "A relational database such as Postgres: many relationships and exact-correctness rules" },
      { id: "c", label: "A search engine, since customers will search for events" },
      { id: "d", label: "A time-series database, since orders happen over time" },
    ],
    correctId: "a",
    explanation:
      "Rule of thumb: count the joins. Lots of relationships between entities, plus money or tickets that must always be exactly right, point to SQL: foreign keys, joins and transactions are built for this. A document store suits mostly self-contained records that need to scale out. A search engine or time-series database can be added alongside for search or metrics, but is not where the source of truth for orders lives.",
    tags: { level: "mid", skill: "tradeoff", domains: ["data", "architecture"] },
  },
  {
    id: 602,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Which situations favour a document database such as MongoDB or DynamoDB? (select all)",
    options: [
      { id: "a", label: "Records are mostly self-contained and read as one unit, like a profile page" },
      { id: "b", label: "You need to scale writes across many machines with simple key lookups" },
      { id: "c", label: "Different records have different shapes and the shape changes often" },
      { id: "d", label: "Your data is full of many-to-many relationships queried in many ways" },
      { id: "e", label: "Account balances must always be exactly right across several rows" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Documents shine when a record stands alone (one read returns everything), when you want simple horizontal scaling, and when shapes vary. They are awkward for many-to-many relationships, where you either duplicate data or do the joins yourself in application code, and for multi-row correctness such as balances. That is where relational databases and transactions earn their keep (many document databases have since added transactions; check what yours really offers).",
    explainIllustration: sd("doc-vs-relational", "A JSON document with copied friend names beside people and friendships tables linked by id", "Self-contained records vs linked records"),
    tags: { level: "mid", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 603,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Document databases are often called \"schemaless\". A more accurate description of what actually happens is:",
    options: [
      { id: "b", label: "There is genuinely no structure at all, so any code can read any document safely" },
      { id: "c", label: "Schema-on-write: every document is checked when it is stored, as in SQL" },
      { id: "d", label: "The structure is fixed forever by the first document that is stored" },
      { id: "a", label: "Schema-on-read: nothing is enforced on write, but the code that reads the data still assumes a structure" },
    ],
    correctId: "a",
    explanation:
      "Your code always assumes some shape (a `name` field, an `email` field), so a schema exists; the question is only where it is checked. A relational database checks it when you write (schema-on-write) and refuses bad data. A document database by default checks nothing on write (many offer optional validation), so a mismatch shows up later, when something reads an old or odd document. Flexible is the benefit; surprises at read time is the cost.",
    tags: { level: "senior", skill: "concept", domains: ["data"] },
  },

  // ───── Lesson 7: transactions and ACID ─────
  {
    id: 604,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A bank account shows 1,500 in an ATM and in a banking app at the same moment. The ATM withdraws 200, leaving 1,300. The app user, still looking at 1,500, withdraws 1,500 and the system lets it through, leaving -200.\n\nEach withdrawal, taken alone, completed fully and was saved. Which ACID property was missing?",
    options: [
      { id: "a", label: "Isolation: two transactions running at the same time interfered with each other" },
      { id: "b", label: "Atomicity: one withdrawal was only half done" },
      { id: "c", label: "Durability: a saved withdrawal was forgotten" },
      { id: "d", label: "None; this is an application bug, not something a database can prevent" },
    ],
    correctId: "a",
    explanation:
      "Both transactions completed, so atomicity and durability held. The problem is that the second one acted on a stale read of the balance while the first was changing it, which is what isolation is meant to prevent. Databases offer this at various strength levels (isolation levels), and an application can also make the update itself safe, for example with a locked read or a single conditional UPDATE. The bug is real, but it is exactly the kind a database can help prevent.",
    explainIllustration: sd("lost-update", "Two clients read balance 1,500, one withdraws 200, the other withdraws 1,500 on stale data", "The second read was stale by the time it wrote"),
    tags: { level: "mid", skill: "incident", domains: ["data"] },
  },
  {
    id: 605,
    type: "match",
    topic: "architecture",
    difficulty: "easy",
    prompt: "Match each ACID letter to what it promises.",
    left: [
      { id: "a", label: "Atomicity" },
      { id: "c", label: "Consistency" },
      { id: "i", label: "Isolation" },
      { id: "d", label: "Durability" },
    ],
    right: [
      { id: "ra", label: "It all happens or none of it does" },
      { id: "rc", label: "Your rules still hold afterwards, like balance never below zero" },
      { id: "ri", label: "Transactions running at the same time do not step on each other" },
      { id: "rd", label: "Once it says saved, it stays saved even if the server crashes" },
    ],
    pairs: { a: "ra", c: "rc", i: "ri", d: "rd" },
    explanation:
      "Atomicity, consistency, isolation, durability. A small caveat worth knowing: atomicity, isolation and durability are things the database provides, while consistency is partly your job, because you define the rules (constraints, invariants) and the database helps keep them. Many NoSQL databases have added transactions too, so the useful question is which of these four a given database really gives you.",
    explainIllustration: sd("acid-four", "Four tiles for atomicity, consistency, isolation and durability", "Four promises, one word"),
    tags: { level: "junior", skill: "concept", domains: ["data"] },
  },
  {
    id: 606,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A transfer of 100 from account A to account B first subtracts 100 from A, then adds 100 to B. The server crashes after the subtraction and before the addition.\n\nWhat does atomicity guarantee here?",
    options: [
      { id: "b", label: "The subtraction is kept and the addition is retried by hand later" },
      { id: "c", label: "Both accounts are frozen until a person checks them" },
      { id: "a", label: "Neither change is kept: the subtraction is undone" },
      { id: "d", label: "Nothing; atomicity only concerns two users at once" },
    ],
    correctId: "a",
    explanation:
      "Atomic means indivisible: the transaction is applied completely or not at all, so a crash in the middle cannot leave money vanished. Concurrent users are the concern of isolation, not atomicity. Without a transaction, the half-done state is exactly what you would be left with.",
    tags: { level: "junior", skill: "concept", domains: ["data"] },
  },
  {
    id: 607,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A database tells your app \"saved\". One second later the server loses power and restarts.\n\nWhat does durability promise?",
    options: [
      { id: "b", label: "The data is still in memory on the restarted server" },
      { id: "c", label: "No other transaction can read the data in the meantime" },
      { id: "d", label: "The data will be copied to every region within a second" },
      { id: "a", label: "The saved data is still there after the restart" },
    ],
    correctId: "a",
    explanation:
      "Durability means a committed write survives a crash. Databases get it by writing to disk (and usually to a write-ahead log) before saying \"saved\". Memory is lost on power loss, hiding data from others is isolation, and cross-region copying is replication, a separate feature with its own guarantees.",
    tags: { level: "junior", skill: "concept", domains: ["data"] },
  },
  {
    id: 608,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An AI agent builds the checkout for a concert app and says: \"I clicked around, and buying the last seat works perfectly.\" The code reads the seat, checks it is free, then marks it sold in two separate steps.\n\nWhat should you ask for before accepting it?",
    options: [
      { id: "a", label: "Make the check and the update one atomic step, and test with two buyers at the same instant" },
      { id: "b", label: "Run more manual click-through tests, at different times of day and on different devices" },
      { id: "c", label: "Move to a bigger server, so requests finish faster and rarely overlap" },
      { id: "d", label: "Put a cache in front of the seat lookup, so the check is quicker" },
    ],
    correctId: "a",
    explanation:
      "Check-then-update is a classic race: two buyers can both pass the check before either one writes. It never shows up when you are the only person clicking, which is why the fix needs a transaction (or one atomic conditional UPDATE) and a test that fires two requests together. A faster server only shrinks the window, and a cache can make the check staler, not safer.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["data", "agentic-workflow"] },
  },
  {
    id: 609,
    type: "match",
    topic: "architecture",
    difficulty: "hard",
    prompt: "Match each concurrency anomaly to what goes wrong.",
    left: [
      { id: "dirty", label: "Dirty read" },
      { id: "lost", label: "Lost update" },
      { id: "nonrep", label: "Non-repeatable read" },
      { id: "skew", label: "Write skew" },
    ],
    right: [
      { id: "r1", label: "You read another transaction's change before it has committed" },
      { id: "r2", label: "Two read-modify-write cycles overlap and one silently overwrites the other" },
      { id: "r3", label: "Reading the same row twice in one transaction gives two different values because someone committed in between" },
      { id: "r4", label: "Two transactions each check a shared rule, then update different rows, and together break the rule" },
    ],
    pairs: { dirty: "r1", lost: "r2", nonrep: "r3", skew: "r4" },
    explanation:
      "These are the bugs weaker isolation levels allow. Stronger levels (repeatable read, serializable) rule more of them out, at a cost in speed or retries. A classic write skew: two on-call doctors each see that the other is still on call, so each goes off call, leaving nobody. Knowing the names helps you ask the right question of a database: which of these can still happen at the isolation level I am using?",
    tags: { level: "senior", skill: "concept", domains: ["data"] },
  },
  {
    id: 610,
    type: "snippet",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Two requests withdraw from the same account at the same time. Which version cannot lose an update or overdraw the account?",
    snippets: [
      {
        id: "a",
        code: `const { balance } = await db.one("SELECT balance FROM accounts WHERE id = $1", [id]);
if (balance >= amount) {
  await db.none("UPDATE accounts SET balance = $2 WHERE id = $1", [id, balance - amount]);
}`,
      },
      {
        id: "b",
        code: `const res = await db.result(
  "UPDATE accounts SET balance = balance - $2 WHERE id = $1 AND balance >= $2",
  [id, amount]
);
if (res.rowCount === 0) throw new Error("insufficient funds");`,
      },
      {
        id: "c",
        code: `const balance = cache.get(id);
if (balance >= amount) {
  cache.set(id, balance - amount);
  await db.none("UPDATE accounts SET balance = $2 WHERE id = $1", [id, balance - amount]);
}`,
      },
    ],
    correctId: "b",
    explanation:
      "Version b does the check and the change in one statement that the database runs atomically, so a second request sees the already-reduced balance, and the rowCount tells you whether it worked. Versions a and c read the balance into the app, decide there, then write back an absolute number: two requests can both read 1,500 and both write, and the later write erases the earlier one. A cache makes it worse by adding another stale copy.",
    explainIllustration: sd("lost-update", "Two clients read balance 1,500, one withdraws 200, the other withdraws 1,500 on stale data", "Do the check and the change in one atomic step"),
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["data"] },
  },

  // ───── Lesson 8: indexes ─────
  {
    id: 611,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "Adding an index on `users.email` makes email lookups almost instant. What does it cost?",
    options: [
      { id: "b", label: "Nothing; an index is free speed" },
      { id: "c", label: "Reads on other columns get slower" },
      { id: "d", label: "The table can no longer be written to" },
      { id: "a", label: "Extra storage, and every write must also update the index" },
    ],
    correctId: "a",
    explanation:
      "An index is an extra structure kept in step with the table, so it takes space and every insert, update or delete has to maintain it. It trades a little write speed and disk for much faster reads on the column you search by. That trade-off is the answer interviewers listen for, and the reason for the rule: index what you actually search by, not everything.",
    explainIllustration: sd("index-vs-seqscan", "An index scan walks a tree to a few rows; a sequential scan reads every row and sorts", "Faster reads, slightly slower writes"),
    tags: { level: "junior", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 612,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A page in your app has become slow. The query behind it filters 8 million rows by `customer_id`. What is one of the first things to check?",
    options: [
      { id: "a", label: "Whether `customer_id` has an index, by looking at the query plan" },
      { id: "b", label: "Whether to rewrite the page in a faster language" },
      { id: "c", label: "Whether to shard the database right away" },
      { id: "d", label: "Whether to add ten more app servers" },
    ],
    correctId: "a",
    explanation:
      "A missing index turns a lookup into a scan of every row, and it is one of the cheapest and most common causes of a slow page. Run `EXPLAIN` on the query: a sequential scan on a big table where you filter by one column is the giveaway. You can also ask a coding agent to list your slowest queries and which columns lack an index. Sharding or more app servers are heavy answers to a problem that an index often solves.",
    tags: { level: "junior", skill: "measurement", domains: ["data", "observability"] },
  },
  {
    id: 613,
    type: "boolean",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "True or false: to make every query fast, you should index every column in every table.",
    correct: false,
    explanation:
      "False. Each index costs space and slows every write, and many columns are never searched on. Index the columns you filter, join or sort by in queries that matter, check with EXPLAIN that they are used, and drop the ones that are not.",
    tags: { level: "junior", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 614,
    type: "fill",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "Imagine the simplest database: a text file where every save adds a line to the end. Writing is fast, but finding \"Jessica\" means reading the whole file.\n\nWhat small lookup table, saying where Jessica's data starts, fixes that?",
    accept: ["index", "an index", "database index", "a database index", "indexes", "hash index", "a hash index"],
    placeholder: "one word",
    explanation:
      "An index. It maps a value (an email, a name) to where the row lives, so the database jumps straight there instead of reading everything. Real databases keep the index in a structure such as a B-tree, so the lookup stays fast even with millions of rows.",
    tags: { level: "junior", skill: "concept", domains: ["data"] },
  },

  // ───── Lesson 9: LSM trees, B-trees, the write-ahead log ─────
  {
    id: 615,
    type: "order",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Put the steps of an LSM-tree database handling a write in order, first to last.",
    items: [
      { id: "log", label: "Append the change to a write-ahead log on disk" },
      { id: "mem", label: "Insert it into a sorted in-memory table" },
      { id: "flush", label: "When the memory table is full, write it out as a sorted file" },
      { id: "merge", label: "In the background, merge sorted files together" },
    ],
    correctOrder: ["log", "mem", "flush", "merge"],
    explanation:
      "The log comes first so a crash cannot lose an acknowledged write. The sorted in-memory table (the memtable) absorbs writes quickly. When it fills, it is written to disk as an immutable sorted file, and a background process called compaction merges files and throws away overwritten values. Because old files are never edited, writes are just appends, which is why LSM engines like Cassandra write fast.",
    explainIllustration: sd("lsm-vs-btree", "LSM tree: memtable flushed to sorted files then merged; B-tree: pages in a tree split when full", "Append and merge, versus find and update in place"),
    tags: { level: "senior", skill: "concept", domains: ["data"] },
  },
  {
    id: 616,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Match each storage-engine term to what it is.",
    left: [
      { id: "lsm", label: "LSM tree" },
      { id: "btree", label: "B-tree" },
      { id: "wal", label: "Write-ahead log" },
      { id: "mt", label: "Memtable" },
    ],
    right: [
      { id: "r1", label: "New writes go to memory then sorted files on disk, merged in the background" },
      { id: "r2", label: "Data in fixed-size pages organised as a tree, updated in place, split when full" },
      { id: "r3", label: "A record of what the database is about to do, replayed after a crash" },
      { id: "r4", label: "The sorted in-memory buffer that absorbs writes before they reach disk" },
    ],
    pairs: { lsm: "r1", btree: "r2", wal: "r3", mt: "r4" },
    explanation:
      "Cassandra and RocksDB use LSM trees; Postgres, SQLite and most classic relational databases use B-trees. Both kinds use a write-ahead log, so a crash halfway through a change can be recovered by replaying the log. The memtable is the in-memory part of an LSM tree.",
    explainIllustration: sd("lsm-vs-btree", "LSM tree: memtable flushed to sorted files then merged; B-tree: pages in a tree split when full", "Two designs behind most databases"),
    tags: { level: "senior", skill: "concept", domains: ["data"] },
  },
  {
    id: 617,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A service ingests hundreds of thousands of log events per second and queries them only occasionally. Which storage design is the natural lean?",
    options: [
      { id: "b", label: "A B-tree engine: updating a page in place is cheaper than appending when writes are heavy" },
      { id: "a", label: "An LSM-tree engine: writes are appends, so a heavy write load is cheap" },
      { id: "c", label: "A search engine, because logs are text" },
      { id: "d", label: "Either one; the engine only affects how fast reads are" },
    ],
    correctId: "a",
    explanation:
      "LSM trees turn random writes into sequential appends and background merges, which suits write-heavy workloads such as logging and event streams (compaction does add background write work, which is the cost to watch). B-trees update pages in place, so each write costs a read-modify-write of a page and possible page splits. Engines matter for both reads and writes, which is the whole reason there are two designs.",
    explainIllustration: sd("lsm-vs-btree", "LSM tree: memtable flushed to sorted files then merged; B-tree: pages in a tree split when full", "Write-heavy leans LSM; read-heavy leans B-tree"),
    tags: { level: "senior", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 618,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "An online store is read-heavy: people browse and search all day, and a small share of requests are orders. Reads must be fast and predictable.\n\nWhich design is the natural lean?",
    options: [
      { id: "b", label: "An LSM engine, because it is the fastest choice for every workload" },
      { id: "c", label: "An append-only log file, scanned from the start for each lookup" },
      { id: "a", label: "A B-tree engine: finding a key is a short, predictable walk down the tree" },
      { id: "d", label: "A time-series database" },
    ],
    correctId: "a",
    explanation:
      "A B-tree keeps data in sorted, fixed-size pages, so a lookup visits a handful of pages from the root to the right leaf, and reads are fast and predictable. The price is that each write updates a page in place. No engine is best for every workload (LSM trades read cost for write speed), a log scan is far too slow for lookups, and a time-series database is for timestamped measurements, not a product catalogue.",
    tags: { level: "mid", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 619,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "What is the main read-side downside of an LSM-tree engine compared with a B-tree?",
    options: [
      { id: "b", label: "Reads cannot be served while a merge is running" },
      { id: "c", label: "Data can only be found by exact key, never scanned in key order" },
      { id: "d", label: "Every read must first replay the write-ahead log" },
      { id: "a", label: "A read may have to check several files to find the newest version of a key" },
    ],
    correctId: "a",
    explanation:
      "Because the same key can appear in several immutable files (an old value and newer ones), a read looks in the memtable and then in files from newest to oldest. Engines reduce this with merging (compaction) and with Bloom filters that quickly say \"this file definitely does not contain that key\". Merges run in the background and do not stop reads (though they compete for disk), files are sorted so range scans work, and normal reads do not replay the log.",
    tags: { level: "senior", skill: "tradeoff", domains: ["data"] },
  },
  {
    id: 620,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A database server crashes in the middle of changing a page. On restart it replays a record it wrote before making the change.\n\nWhat is that record called, and what does it protect?",
    options: [
      { id: "a", label: "The write-ahead log, which lets the database finish or undo half-done changes after a crash" },
      { id: "b", label: "The index, which keeps a sorted second structure to speed up lookups after a crash" },
      { id: "c", label: "The cache, which keeps recently used rows in memory" },
      { id: "d", label: "The replica, which takes over reads when the main one fails" },
    ],
    correctId: "a",
    explanation:
      "The write-ahead log (WAL) is written before the database changes anything, so it always knows what it was about to do. After a crash it replays the log to get back to a consistent state, which is how both B-tree and LSM engines keep their durability promise. Indexes speed up lookups, caches speed up reads, and replicas are separate copies on other machines.",
    explainIllustration: sd("write-ahead-log", "Append intent to the log, change the page, crash, then replay the log", "Write down what you will do before you do it"),
    tags: { level: "mid", skill: "concept", domains: ["data"] },
  },
  {
    id: 621,
    type: "multi",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "Which statements about storage engines are true? (select all)",
    options: [
      { id: "a", label: "LSM compaction merges sorted files and drops values that were overwritten or deleted" },
      { id: "b", label: "A Bloom filter lets an LSM engine skip files that cannot contain the key" },
      { id: "c", label: "A B-tree updates pages in place, and splits a page in two when it fills" },
      { id: "d", label: "An LSM engine edits old files in place to apply updates" },
      { id: "e", label: "A B-tree engine does not need a write-ahead log" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Compaction, Bloom filters and in-place page updates with splits are the real mechanics. LSM files are immutable: updates are new entries that supersede old ones until compaction removes the old ones. B-trees do need a log: an in-place update that is interrupted (for example a split that has written one page but not another) would otherwise leave the tree corrupt.",
    tags: { level: "senior", skill: "concept", domains: ["data"] },
  },

  // ───── Lesson 10: special-purpose databases ─────
  {
    id: 622,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "You need to search the text of millions of documents for a word like \"cat\". A search engine such as Elasticsearch answers this with one lookup instead of reading every document. Why?",
    options: [
      { id: "b", label: "It keeps every document in memory, so scanning them all is instant" },
      { id: "c", label: "It compresses documents so that scans are fast" },
      { id: "a", label: "It flips the index: for each word it stores the list of documents that contain it" },
      { id: "d", label: "It stores each document as one table row per sentence" },
    ],
    correctId: "a",
    explanation:
      "An inverted index maps each word to the documents (and positions) where it appears, so finding \"cat\" means reading one entry and getting a list. A normal index goes from document to its words; this one goes the other way round. Search engines add stemming, ranking and typo tolerance on top, which is why they are used for search and not as the main store of record.",
    explainIllustration: sd("inverted-index", "Documents on the left, an index from each word to its documents on the right", "Search a word with one lookup"),
    tags: { level: "mid", skill: "concept", domains: ["data"] },
  },
  {
    id: 623,
    type: "match",
    topic: "architecture",
    difficulty: "medium",
    prompt: "Match each workload to the kind of database built for it.",
    left: [
      { id: "txt", label: "Full-text search over articles" },
      { id: "ts", label: "CPU usage of servers: \"what happened in the last 5 minutes?\"" },
      { id: "ana", label: "Analytics: \"how many customers spent more than $500?\"" },
      { id: "doc", label: "Self-contained profiles that must scale out by key" },
    ],
    right: [
      { id: "r1", label: "Search engine, such as Elasticsearch" },
      { id: "r2", label: "Time-series database, such as InfluxDB" },
      { id: "r3", label: "Column-oriented database, such as ClickHouse" },
      { id: "r4", label: "Document database, such as MongoDB or DynamoDB" },
    ],
    pairs: { txt: "r1", ts: "r2", ana: "r3", doc: "r4" },
    explanation:
      "Each is shaped around one access pattern: words to documents, data ordered by time, one column at a time across many rows, one key to one self-contained record. You do not need any of them on day one. When one specific question keeps getting slow in your main database, that is the signal that a specialised store might be the answer.",
    explainIllustration: sd("row-vs-column", "A row store reads whole rows; a column store reads only the column the question needs", "Pick the store whose shape matches the question"),
    tags: { level: "mid", skill: "tradeoff", domains: ["data", "architecture"] },
  },
  {
    id: 624,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Why can a column-oriented database such as ClickHouse answer \"how many customers have spent more than $500?\" so much faster than a row-oriented one over a huge table?",
    options: [
      { id: "a", label: "It stores each column together, so the query reads only the one column it needs" },
      { id: "b", label: "It stores only the most recent rows" },
      { id: "c", label: "It never writes to disk" },
      { id: "d", label: "It precomputes the answer to every possible question when data is written" },
    ],
    correctId: "a",
    explanation:
      "A row store keeps all of a customer's fields together, so scanning for one field still drags every other field through memory. A column store keeps each column in its own run, so an analytical query over 500 million rows reads only the spend column (which also compresses well). The trade-off: writing or fetching one whole row touches many columns, so these stores suit analytics, not order processing.",
    explainIllustration: sd("row-vs-column", "A row store reads whole rows; a column store reads only the column the question needs", "Read one column, not every row"),
    tags: { level: "mid", skill: "concept", domains: ["data"] },
  },
  {
    id: 625,
    type: "boolean",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "True or false: a new project should start with a search engine, a time-series database and a column store alongside its main database, just to be safe.",
    correct: false,
    explanation:
      "False. Each extra datastore is more to run, keep in sync and debug. Start with one general-purpose database, and add a specialised store when a question you actually need keeps being too slow (search, metrics over time, heavy analytics). The special stores are the answer to a measured problem, not a starting kit.",
    tags: { level: "junior", skill: "tradeoff", domains: ["architecture", "data"] },
  },

  // ───── Lesson 11: how services talk ─────
  {
    id: 626,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "A two-person team is starting a new product. Someone suggests splitting it into ten microservices from the beginning.\n\nWhat is the usual better starting point, and when do you split?",
    options: [
      { id: "b", label: "Ten services, so every feature can scale independently from day one" },
      { id: "c", label: "One service per database table, so each service owns its data" },
      { id: "a", label: "One app (a monolith); split a piece out when it must scale alone or another team owns it" },
      { id: "d", label: "Two services: one for reads and one for writes" },
    ],
    correctId: "a",
    explanation:
      "A monolith is simpler to build, test, deploy and debug: one codebase, in-process calls, one deploy. Microservices bring network calls, versioning, partial failures and a lot of operational work. Split a piece out for a real reason: it needs to scale independently, or a separate team owns it and needs to ship on its own schedule. Splitting later is entirely possible and much cheaper than carrying the cost from day one.",
    tags: { level: "junior", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 627,
    type: "multi",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "JSON is the default way for services to exchange data. Which of these are real drawbacks of JSON? (select all)",
    options: [
      { id: "a", label: "It is verbose: field names and punctuation make messages bigger than a binary format" },
      { id: "b", label: "Very large numbers can lose precision when JavaScript reads them" },
      { id: "c", label: "It cannot hold raw binary data, so images must be turned into text first, which makes them bigger" },
      { id: "d", label: "Humans cannot read it" },
      { id: "e", label: "Browsers cannot parse it" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "JSON is popular precisely because people can read it and every language parses it. The drawbacks are size (the same record can be 81 bytes as JSON but about 33 as Protocol Buffers or 32 as Avro), number handling (JavaScript numbers are 64-bit floats, so integers beyond 2^53 are rounded), and no native binary type (usually Base64-encoded, about a third larger).",
    explainIllustration: sd("encoding-sizes", "Bars comparing the size of one record as JSON, Protocol Buffers and Avro", "Readable versus compact"),
    tags: { level: "mid", skill: "concept", domains: ["architecture", "data"] },
  },
  {
    id: 628,
    type: "fill",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A service sends 10 million records a day as JSON, and each record is about 81 bytes. Roughly how many gigabytes of payload is that per day? (decimal GB, 1 GB = 1,000,000,000 bytes)",
    accept: ["0.81"],
    numeric: { value: 0.81, tolerance: 0.15 },
    placeholder: "GB per day",
    explanation:
      "10,000,000 × 81 bytes = 810,000,000 bytes, about 0.81 GB per day. The same records in a compact binary format at about 33 bytes would be roughly 0.33 GB per day. The absolute numbers are small here, but at billions of messages, or when every byte crosses a paid network link, the format matters, and it is worth being able to do this arithmetic in your head.",
    tags: { level: "mid", skill: "measurement", domains: ["architecture"] },
  },
  {
    id: 629,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A Python API returns an order id as a JSON number: `9007199254740993`. A browser app that parses the response shows the id as `9007199254740992`, and a lookup by that id fails.\n\nWhat is the most robust fix?",
    options: [
      { id: "b", label: "Send the id as a JSON number with a decimal part, such as 9007199254740993.0" },
      { id: "a", label: "Send the id as a string in the JSON, which is why some big services send ids as text" },
      { id: "c", label: "Switch the server to a different JSON library" },
      { id: "d", label: "Shorten ids to 15 digits when sending them to the browser" },
    ],
    correctId: "a",
    explanation:
      "JavaScript represents every number as a 64-bit float, which holds integers exactly only up to 2^53 − 1 (9007199254740991); beyond that, nearby integers collapse together. The precision is lost when the browser parses the number, so no server-side formatting of it (a decimal part, another library) can fix it. Sending large ids as strings (as Twitter did for its tweet ids) avoids the problem completely. Shortening ids would make different ids collide.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["languages", "architecture"] },
  },
  {
    id: 630,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "During a rolling deploy, half your servers run the new version, which adds an optional field `nickname` to a message. The other half still run the old code and receive messages with the new field.\n\nWhat must be true for this to work?",
    options: [
      { id: "b", label: "Every server must be upgraded at exactly the same moment" },
      { id: "c", label: "Old code must reject messages that contain unknown fields, so that mistakes are caught early" },
      { id: "a", label: "Old code must ignore fields it does not know, and new code must still read old messages without the field" },
      { id: "d", label: "A translator service must re-encode every message between old and new servers" },
    ],
    correctId: "a",
    explanation:
      "You can never update every server and client at the same instant, so old and new code run side by side and both must understand the same messages. Backward compatibility means new code can read data written by old code; forward compatibility means old code can read data written by new code (by skipping what it does not understand). Formats like Protocol Buffers and Avro are designed for this, with rules such as adding only optional fields and never reusing a field number.",
    explainIllustration: sd("schema-compat", "Old v1 and new v2 servers running side by side and reading the same messages", "Backward: new reads old. Forward: old reads new."),
    tags: { level: "senior", skill: "concept", domains: ["architecture", "release-engineering"] },
  },
  {
    id: 631,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "You are publishing an API that thousands of third-party developers, using many languages, will call from their own apps.\n\nWhich style is the usual default?",
    options: [
      { id: "b", label: "gRPC with Protocol Buffers, since it is smaller and faster" },
      { id: "c", label: "A shared database that every developer connects to" },
      { id: "d", label: "A message queue that every developer must read from" },
      { id: "a", label: "REST over HTTP with JSON: universal, easy to try, easy to debug" },
    ],
    correctId: "a",
    explanation:
      "For a public API the winning property is that everyone can use it with tools they already have (curl, a browser, any HTTP library), and REST over HTTP with JSON is the default for that reason. gRPC is great between your own services but needs generated clients and tooling, and exposing a database or queue directly to outsiders gives away your internals.",
    explainIllustration: sd("service-comms", "REST for public clients, gRPC between internal services, a queue as a buffer between a producer and a worker", "Pick the channel by who is on the other end"),
    tags: { level: "junior", skill: "convention", domains: ["architecture"] },
  },
  {
    id: 632,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Two of your own internal services call each other tens of thousands of times a second, and latency and bandwidth matter more than being able to read the traffic by eye.\n\nWhich option fits best?",
    options: [
      { id: "a", label: "gRPC with Protocol Buffers: compact binary messages and generated clients" },
      { id: "b", label: "Public REST endpoints with JSON, shared with outside developers" },
      { id: "c", label: "REST endpoints that return XML, which is easy to read in a browser" },
      { id: "d", label: "A shared database table that each service polls for new rows" },
    ],
    correctId: "a",
    explanation:
      "Between services you control, you can afford generated clients and a schema file, and in return get smaller messages, faster encoding and strict typing. That is gRPC's usual home. JSON or XML over REST works but costs more bytes and CPU at this rate, and polling a shared table adds load and delay and couples the services to one schema.",
    explainIllustration: sd("service-comms", "REST for public clients, gRPC between internal services, a queue as a buffer between a producer and a worker", "Compact and typed between your own services"),
    tags: { level: "mid", skill: "tradeoff", domains: ["architecture"] },
  },
  {
    id: 633,
    type: "single",
    topic: "architecture",
    difficulty: "easy",
    prompt:
      "When a user signs up, the app must send a welcome email, which takes a couple of seconds and sometimes fails.\n\nWhat is the better design?",
    options: [
      { id: "b", label: "Send the email inside the request, so the user waits for it" },
      { id: "a", label: "Put a job on a queue, answer the user straight away, and let a background worker send the email" },
      { id: "c", label: "Skip the email whenever the mail server is slow" },
      { id: "d", label: "Retry the email in a loop inside the request until it succeeds" },
    ],
    correctId: "a",
    explanation:
      "Slow or flaky work belongs off the request path. The app drops a message in a queue and responds immediately; a worker picks the job up in the background and can retry it if the mail server is down. The user is not blocked, and a failed email does not fail the sign-up.",
    explainIllustration: sd("queue-retry", "An API enqueues a job; a worker retries with backoff and dead-letters after N tries", "Respond fast; do the slow part later"),
    tags: { level: "junior", skill: "design", domains: ["queues-async"] },
  },
  {
    id: 634,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A service sends messages through a queue to a worker service. The worker service is down for ten minutes for a deploy.\n\nWhat happens to the messages sent in that time?",
    options: [
      { id: "b", label: "They are dropped, because nobody was listening" },
      { id: "c", label: "The sender gets an error for each one, as with a direct call" },
      { id: "a", label: "They wait in the queue and are processed when the worker comes back" },
      { id: "d", label: "The sender must pause and resend them once the worker confirms it is back" },
    ],
    correctId: "a",
    explanation:
      "A queue is a buffer between the two services: the sender is decoupled from whether the receiver is currently up or keeping pace, and the messages wait their turn. That also smooths traffic spikes. Two things to design for: messages may be delivered more than once after a failure, so the worker should be idempotent, and the queue can grow if the worker stays down for long, so monitor its depth.",
    explainIllustration: sd("service-comms", "REST for public clients, gRPC between internal services, a queue as a buffer between a producer and a worker", "Messages wait in line until the worker is ready"),
    tags: { level: "mid", skill: "concept", domains: ["queues-async", "architecture"] },
  },

  // ───── Book extras: replication, partitioning, percentiles, fan-out, OLTP vs OLAP ─────
  {
    id: 635,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "A profile app writes to a primary database and reads from asynchronous replicas. A user saves a new display name, the page reloads, and the old name appears. A moment later, the new one shows.\n\nWhat is happening, and what is a standard fix?",
    options: [
      { id: "b", label: "A race inside the browser cache; clear cookies" },
      { id: "c", label: "The write failed; retry it three times" },
      { id: "d", label: "The primary lost the write; restore from backup" },
      { id: "a", label: "Replication lag; read your own recent writes from the primary (read-your-writes consistency)" },
    ],
    correctId: "a",
    explanation:
      "With asynchronous replication a replica is always slightly behind the primary. A read that lands on a lagging replica shows old data, even though the write succeeded. Common fixes keep the benefits of replicas while giving users what they expect: read from the primary for a short time after a user writes, or for data they own, or track the position of their last write and only read from a replica that has caught up.",
    explainIllustration: sd("replication-lag", "A write reaches the primary at once and a replica a moment later, so an early read sees old data", "Asynchronous copies are always slightly behind"),
    tags: { level: "mid", skill: "incident", domains: ["data", "architecture"] },
  },
  {
    id: 636,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A sensor platform shards its time-series table by timestamp range: today's data goes on one shard, yesterday's on another, and so on. Write volume is huge and constant.\n\nWhat goes wrong, and what is a standard remedy?",
    options: [
      { id: "a", label: "All of today's writes land on one shard (a hot spot); partition by sensor id first, then time" },
      { id: "b", label: "Reads become impossible; remove the timestamp from the table" },
      { id: "c", label: "The shards run out of timestamps; use bigger integers" },
      { id: "d", label: "Nothing; range partitioning always spreads load evenly" },
    ],
    correctId: "a",
    explanation:
      "Partitioning by key range keeps related keys together, which is great for range scans, but with time as the key all current writes hit the newest range, so one shard works while the rest sit idle. Prefixing the key with something that spreads writes (sensor id, or a hash) distributes the load, and you can still scan one sensor's readings over time. This is the same issue as a celebrity user hammering one partition.",
    explainIllustration: sd("hot-partition", "Most requests pile onto one partition while the others sit idle", "A bad partition key creates a hot spot"),
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["data", "architecture"] },
  },
  {
    id: 637,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Your dashboard says the average response time is 200 ms, yet some users complain the site feels slow.\n\nWhich measurement should you look at?",
    options: [
      { id: "b", label: "A more precise average, to more decimals" },
      { id: "a", label: "Percentiles such as p95 and p99, which show how slow the slowest requests are" },
      { id: "c", label: "The fastest request of the day" },
      { id: "d", label: "The number of servers" },
    ],
    correctId: "a",
    explanation:
      "An average hides the tail: if 1 request in 100 takes 5 seconds, the average barely moves, but p99 shows it. The slowest requests are often from your most active users (more data, more calls), and one page may make many calls, so the chance of hitting at least one slow call is high. Teams set targets and alerts on p95 or p99 rather than on the mean.",
    tags: { level: "mid", skill: "measurement", domains: ["observability"] },
  },
  {
    id: 638,
    type: "single",
    topic: "architecture",
    difficulty: "hard",
    prompt:
      "A social feed is read far more often than it is written. A team precomputes each user's home timeline when someone posts (fan-out on write). It works well, until an account with 30 million followers posts and the write queue stalls.\n\nWhat is a sensible refinement?",
    options: [
      { id: "b", label: "Switch every account to fan-out on read" },
      { id: "c", label: "Block popular accounts from posting" },
      { id: "a", label: "Use a hybrid: fan out on write for normal accounts, and merge the few very popular accounts' posts at read time" },
      { id: "d", label: "Delete old followers" },
    ],
    correctId: "a",
    explanation:
      "Fan-out on write makes reads cheap (the timeline is ready) but a single post costs one write per follower, which is manageable for most accounts and disastrous for the biggest. Fan-out on read keeps writes cheap but makes each timeline load query many accounts. Mixing them, precomputing for the many and merging in the few celebrity posts at read time, is the well-known compromise. It is a good example of choosing based on the load you actually have.",
    tags: { level: "senior", skill: "design", domains: ["architecture", "data"] },
  },
  {
    id: 639,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "The book splits maintainability into three parts: operability, simplicity and evolvability. Which part is about helping new engineers understand the system by removing accidental complexity?",
    options: [
      { id: "b", label: "Operability" },
      { id: "c", label: "Evolvability" },
      { id: "d", label: "Reliability" },
      { id: "a", label: "Simplicity" },
    ],
    correctId: "a",
    explanation:
      "Simplicity is about managing complexity: good abstractions and removing complexity that comes from the implementation rather than the problem. Operability is making life easy for the people who run the system (monitoring, deploys, clear failure modes), and evolvability is making it easy to change as requirements shift. Reliability is a separate goal, not one of the three parts of maintainability. Messy code makes an AI agent struggle in it just as it does a new hire.",
    explainIllustration: sd("three-goals", "A triangle with reliable, scalable and maintainable at the corners", "Maintainable has three parts of its own"),
    tags: { level: "mid", skill: "concept", domains: ["architecture"] },
  },
  {
    id: 640,
    type: "single",
    topic: "architecture",
    difficulty: "medium",
    prompt:
      "Every night, an analyst runs a report that scans 500 million order rows on the same database that serves checkout. At that time, checkouts slow down.\n\nWhat is the standard fix?",
    options: [
      { id: "a", label: "Copy the data into a separate analytics store, ideally column-oriented, and run reports there" },
      { id: "b", label: "Add more app servers in front of the database" },
      { id: "c", label: "Index every column of the orders table" },
      { id: "d", label: "Delete old orders so the table is smaller" },
    ],
    correctId: "a",
    explanation:
      "Transaction processing (OLTP: many small reads and writes by key, low latency) and analytics (OLAP: big scans and aggregates over many rows) have opposite shapes, and a long scan on the same database fights with checkout for I/O and locks. Teams copy data to a warehouse or column store, usually via a read replica or a change stream, so reports can run as heavy as they like. Indexing everything slows writes, and deleting history destroys the data the analyst needs.",
    explainIllustration: sd("row-vs-column", "A row store reads whole rows; a column store reads only the column the question needs", "Run analytics on a store built for scans"),
    tags: { level: "mid", skill: "design", domains: ["data", "architecture"] },
  },
];
