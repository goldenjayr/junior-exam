import type { QuizTopic } from "../quiz/types.ts";

/**
 * A beginner primer per quiz topic. It is the fallback that sits under every question on the
 * "Understand this" page when the question is not yet covered by a full illustrated lesson.
 */
export type TopicPrimer = {
  title: string;
  /** What this whole area is, in everyday words. */
  eli5: string;
  /** A comparison that makes it stick. */
  analogy: string;
  /** The handful of ideas everything else in the topic is built from. */
  ideas: { heading: string; body: string }[];
  /** A good way to practise it. */
  practice: string;
};

export const topicPrimers: Record<QuizTopic, TopicPrimer> = {
  javascript: {
    title: "JavaScript",
    eli5: "JavaScript is the language that makes web pages do things: react to clicks, fetch data, update what you see. It also runs on servers through Node.",
    analogy: "If HTML is the skeleton of a page and CSS its clothes, JavaScript is its muscles and reflexes.",
    ideas: [
      { heading: "Values and references", body: "Numbers and strings are copied when you pass them around. Objects and arrays are shared: two names can point at the same object, so changing one changes both." },
      { heading: "Scope and closures", body: "A function remembers the variables around it when it was created. That is a closure, and it explains many surprising results in loops and callbacks." },
      { heading: "One thread and the event loop", body: "JavaScript does one thing at a time. Slow work such as network calls is handed off, and its callback is queued to run when the current code finishes." },
      { heading: "Promises and async/await", body: "A promise is a placeholder for a result that arrives later. await pauses your function until it is ready, without freezing everything else." },
    ],
    practice: "Predict the output of a small snippet before running it, then explain the difference to yourself in one sentence.",
  },
  typescript: {
    title: "TypeScript",
    eli5: "TypeScript is JavaScript with labels on your data, so mistakes like calling a number as if it were text are caught while you write, before anyone runs the code.",
    analogy: "Labelled boxes in a warehouse: you cannot put a kettle in the box marked books without a warning.",
    ideas: [
      { heading: "Types are erased", body: "TypeScript checks your code, then removes the types. At runtime only JavaScript remains, so a type cannot validate data that arrives from outside." },
      { heading: "Narrowing", body: "Checks such as typeof or if (x) tell TypeScript which kind of value you have inside that branch." },
      { heading: "Unions and generics", body: "A union says a value is one of several things. A generic says a function works for many types while keeping them linked." },
      { heading: "unknown over any", body: "any switches checking off. unknown forces you to check before you use a value, which is safer." },
    ],
    practice: "Take a function that accepts any, replace it with a precise type, and see what the compiler now catches.",
  },
  tailwind: {
    title: "Tailwind CSS",
    eli5: "Tailwind gives you tiny single-purpose style classes, like p-4 for padding or text-lg for larger text, that you combine right in your HTML.",
    analogy: "Lego bricks for styling: small standard pieces you snap together, instead of carving one custom shape per element.",
    ideas: [
      { heading: "Utility classes", body: "Each class does one job. A button is a handful of them together." },
      { heading: "Variants", body: "Prefixes like hover: and md: apply a class only in some state or screen size." },
      { heading: "Design tokens", body: "Spacing, colours and sizes come from a shared scale, which keeps the look consistent." },
      { heading: "Class order and conflicts", body: "When two classes set the same property, the generated stylesheet decides, not the order in your class attribute." },
    ],
    practice: "Rebuild a small card with only utility classes, then make it responsive with md: and lg: variants.",
  },
  react: {
    title: "React",
    eli5: "React builds screens from small reusable pieces called components. You describe what the screen should look like for the current data, and React updates the page when the data changes.",
    analogy: "A slide template: you change the data, and every slide using the template updates itself.",
    ideas: [
      { heading: "State", body: "State is a component's memory. Changing it with its setter tells React to render again." },
      { heading: "Render is a snapshot", body: "Each render sees the state values from that moment, which is why a callback can see an old value (a stale closure)." },
      { heading: "Effects", body: "Effects run after the screen updates, for work outside React like subscriptions. List their dependencies honestly." },
      { heading: "Keys", body: "Keys tell React which list item is which, so it keeps the right state with the right item when the list changes." },
    ],
    practice: "Build a small list with an add and remove button, then explain what each state update causes to re-render.",
  },
  html: {
    title: "HTML",
    eli5: "HTML describes what is on a page: headings, paragraphs, links, buttons, forms. The right element tells browsers, search engines and screen readers what each thing is.",
    analogy: "The labels in a well-organised library: they help everyone, not only people who can see the shelves.",
    ideas: [
      { heading: "Semantic elements", body: "Use button for buttons, nav for navigation and h1 to h6 for a real outline. They come with keyboard support and meaning for free." },
      { heading: "Forms and labels", body: "Every input needs a label tied to it, so it is clear to everyone and clickable." },
      { heading: "Accessibility", body: "Many people use keyboards or screen readers. Landmarks, headings and names make the page usable for them." },
      { heading: "Meta and loading", body: "Tags in the head describe the page and control how scripts and styles load." },
    ],
    practice: "Tab through your own page with the keyboard only. Anything you cannot reach or understand needs better HTML.",
  },
  nodejs: {
    title: "Node.js",
    eli5: "Node lets JavaScript run on a server, outside the browser. It is good at handling many requests that mostly wait on files, networks and databases.",
    analogy: "One very quick waiter who never stands around: they take an order, hand it to the kitchen, and serve other tables until it is ready.",
    ideas: [
      { heading: "The event loop", body: "Node does one piece of JavaScript at a time and hands I/O to the system. Long CPU work blocks everybody." },
      { heading: "Async everywhere", body: "File and network calls return promises. Forgetting to await one is a common bug." },
      { heading: "Modules and packages", body: "Code is split into modules, and npm packages add ready-made ones. Every dependency is code you now trust." },
      { heading: "Streams and errors", body: "Streams process data piece by piece. Unhandled errors can crash the whole process, so handle them deliberately." },
    ],
    practice: "Write a tiny HTTP server, add a slow synchronous loop, and watch every request stall.",
  },
  css: {
    title: "CSS",
    eli5: "CSS decides how things look and where they go: colours, fonts, spacing and layout.",
    analogy: "Interior design for a page: the rooms (HTML) exist already, CSS decides the paint, the furniture and the layout.",
    ideas: [
      { heading: "The box model", body: "Every element is a box: content, then padding, then border, then margin." },
      { heading: "The cascade", body: "When rules conflict, importance, then specificity, then source order decide the winner." },
      { heading: "Flexbox and grid", body: "Flexbox lays things out along one line. Grid lays them out in rows and columns." },
      { heading: "Responsive design", body: "Fluid sizes and media or container queries let one page fit phones and desktops." },
    ],
    practice: "Build the same card layout with flexbox, then with grid, and notice which feels easier for each shape.",
  },
  postgresql: {
    title: "PostgreSQL and SQL",
    eli5: "PostgreSQL is a database that stores your data in tables of rows and columns. SQL is the language you use to ask it questions and change data.",
    analogy: "A set of spreadsheets that can reliably be linked together and edited by many people at once without mixing up their changes.",
    ideas: [
      { heading: "Tables and keys", body: "Each row has a primary key. Other tables point to it with foreign keys, which is how data is linked." },
      { heading: "Joins", body: "A join combines rows from two tables. The kind of join decides what happens to rows with no match." },
      { heading: "Indexes", body: "An index speeds up lookups on a column, at the cost of space and slower writes." },
      { heading: "Transactions", body: "A transaction makes several changes succeed or fail together, and keeps concurrent users from interfering." },
    ],
    practice: "Run EXPLAIN on a slow query, add an index, and compare the plan before and after.",
  },
  supabase: {
    title: "Supabase and Postgres security",
    eli5: "Supabase gives your app a ready-made database and sign-in system, and lets the browser talk to the database directly. Because the browser is not trusted, the database itself must decide who may see or change each row.",
    analogy: "A building where the front door is open to the street, so every room has its own lock that checks your badge before it lets you in.",
    ideas: [
      { heading: "Row Level Security", body: "RLS is a set of rules on a table that the database checks for every row. With RLS on and no rule, nobody gets in." },
      { heading: "Keys and roles", body: "The anon key is public. The service_role key skips every rule, so it stays on the server." },
      { heading: "Who is calling", body: "Policies read the signed-in user from the JWT with auth.uid(). Only claims users cannot edit are safe to trust." },
      { heading: "Connections", body: "Serverless apps open many connections, so they go through a pooler, and a few session features stop working there." },
    ],
    practice: "Create a table, turn RLS on, and try to read it as the anon role, then as a signed-in user, before and after you add a policy.",
  },
  prisma: {
    title: "Prisma",
    eli5: "Prisma lets you work with your database from TypeScript, using typed methods instead of writing raw SQL for every query.",
    analogy: "A translator between your code and your database that also checks your grammar.",
    ideas: [
      { heading: "The schema file", body: "You describe models and relations in one schema. Prisma generates a typed client and migrations from it." },
      { heading: "Queries", body: "findMany, create and update build SQL for you. include and select decide which related data comes back." },
      { heading: "Migrations", body: "A migration is a recorded change to the database structure, applied in order." },
      { heading: "N+1 and transactions", body: "Looping and querying once per item is slow, so fetch related data together. Use transactions when several writes must succeed together." },
    ],
    practice: "Log the SQL Prisma generates for one query, then reduce it by using include.",
  },
  python: {
    title: "Python",
    eli5: "Python is a readable general-purpose language used for scripts, data work, web back ends and AI.",
    analogy: "Plain-English pseudocode that happens to run.",
    ideas: [
      { heading: "Indentation is syntax", body: "Blocks are defined by indentation, not braces." },
      { heading: "Mutable and immutable", body: "Lists and dicts can change in place; tuples and strings cannot. A mutable default argument is shared between calls." },
      { heading: "Comprehensions and iterators", body: "Compact ways to build or loop over collections, and generators produce values lazily." },
      { heading: "Exceptions", body: "Errors are raised and caught with try and except. Catch specific ones." },
    ],
    practice: "Re-implement a loop as a comprehension, then as a generator, and compare memory use.",
  },
  architecture: {
    title: "System design and architecture",
    eli5: "System design is choosing the boxes and arrows behind an app so it keeps working with real users: where data lives, how requests flow, and what happens when something breaks.",
    analogy: "City planning: roads, water and power are chosen for how many people will live there and what happens in a storm.",
    ideas: [
      { heading: "The one picture", body: "User, app server and database. Everything else is added for a named reason." },
      { heading: "Scale out", body: "Many small servers behind a load balancer, then replicas, shards, caches and queues, one level at a time." },
      { heading: "Failure is normal", body: "Hardware, software and people fail. Design for retries, rollbacks and limited blast radius." },
      { heading: "Trade-offs", body: "Every choice helps one goal (reliable, scalable, maintainable) and costs another. Say which." },
    ],
    practice: "Draw the diagram for an app you use, then ask what happens if each box dies.",
  },
  nextjs: {
    title: "Next.js",
    eli5: "Next.js is a framework on top of React that handles routing, rendering on the server and getting pages to the browser quickly.",
    analogy: "A prepared kitchen for React: stoves, fridge and plumbing are already in place, so you focus on the recipes.",
    ideas: [
      { heading: "Server and client components", body: "Components run on the server by default. Add use client only where you need state or browser APIs." },
      { heading: "Routing by folders", body: "Folders in the app directory become URLs, with layouts shared between pages." },
      { heading: "Rendering and caching", body: "Pages can be built ahead of time, on demand, or streamed. Caches must be refreshed when data changes." },
      { heading: "Data and actions", body: "Fetch data on the server near the database, and use server actions for mutations." },
    ],
    practice: "Open the network tab on one page and find what was sent as HTML and what was sent as JavaScript.",
  },
  devops: {
    title: "DevOps and delivery",
    eli5: "DevOps is the work of getting code safely from a laptop to real users and keeping it running.",
    analogy: "A factory line with quality checks: each step catches problems before they reach the customer.",
    ideas: [
      { heading: "CI and CD", body: "Continuous integration builds and tests every change. Continuous delivery keeps every build ready to ship." },
      { heading: "Safe releases", body: "Staging, gradual rollouts, quick rollback and monitoring limit the harm of a bad change." },
      { heading: "Containers", body: "A container packages the app with what it needs so it runs the same everywhere." },
      { heading: "Observability", body: "Logs, metrics and traces tell you what the system is doing, so you notice problems first." },
    ],
    practice: "Write down how you would undo your last deploy in under two minutes.",
  },
  cloud: {
    title: "Cloud fundamentals",
    eli5: "The cloud is renting computers, storage and ready-made services from a provider instead of buying your own. The provider keeps the machines running; you decide what runs on them and who may use it.",
    analogy: "Renting a flat: the landlord keeps the building standing, but locking your own door is up to you.",
    ideas: [
      { heading: "Shared responsibility", body: "The provider secures the data centers and its services. Your data, settings and permissions are yours to secure." },
      { heading: "Identity and least privilege", body: "Every person and program gets an identity with only the permissions it needs, ideally through short-lived credentials rather than stored keys." },
      { heading: "Private by default", body: "Buckets, databases and servers stay private. Networks, security groups and signed URLs let in only what is needed." },
      { heading: "Scale and survive", body: "Run copies in more than one availability zone, scale on the real bottleneck, and remember that idle resources still cost money." },
    ],
    practice: "Draw your app's request path from the browser to the database, and mark which pieces face the internet and which permissions each one holds.",
  },
  rendering: {
    title: "Rendering strategies",
    eli5: "Rendering is when and where a page's HTML is made: ahead of time, on each request, or in the browser. The choice decides speed, freshness and cost.",
    analogy: "A restaurant: pre-made meals (static), cooked to order (server), or a kit you assemble at the table (client).",
    ideas: [
      { heading: "Static", body: "Built once and served from the edge. Fastest, but only as fresh as the last build." },
      { heading: "Server on request", body: "Built for each request. Fresh and personal, but costs time per visit." },
      { heading: "Revalidation", body: "Serve the stored page and refresh it in the background, a middle path between fresh and fast." },
      { heading: "Streaming", body: "Send the static shell immediately and stream slower parts in as they are ready." },
    ],
    practice: "Pick three pages in an app and decide which strategy each deserves and why.",
  },
  uiux: {
    title: "UI and UX design",
    eli5: "UI is how an interface looks. UX is how it feels to use: whether people can understand it and finish what they came to do.",
    analogy: "A door: UI is the handle's shape, UX is whether you instantly know to push or pull.",
    ideas: [
      { heading: "Hierarchy", body: "Size, weight and position show what matters most. One primary action per area." },
      { heading: "States", body: "Every screen has loading, empty, error and success states. Design all of them." },
      { heading: "Consistency", body: "A shared spacing scale and component set makes an interface predictable." },
      { heading: "Accessibility", body: "Enough contrast, large tap targets and keyboard access are part of good design." },
    ],
    practice: "Squint at a screen: the first thing your eye lands on should be the thing that matters.",
  },
  ai: {
    title: "AI engineering basics",
    eli5: "AI features are built by sending text to a language model and using what it sends back. Good results depend on what you put in the prompt and how you check the output.",
    analogy: "A very well-read intern who knows nothing about your company until you hand them the right pages.",
    ideas: [
      { heading: "Tokens and context", body: "The model reads a limited window of text. Everything it should use must fit in that window." },
      { heading: "Retrieval (RAG)", body: "Find the relevant documents first and put them in the prompt so the model answers from your data." },
      { heading: "Tool use", body: "The model proposes actions; your code decides whether to run them." },
      { heading: "Cost and latency", body: "Longer prompts cost more and take longer. Reuse stable prefixes and cache them." },
    ],
    practice: "Take a real question, write the exact context the model would need, and check whether it fits.",
  },
  agentic: {
    title: "Working with AI agents",
    eli5: "An agent is an AI that can plan and take steps, like reading files and running commands. Your job is to give clear goals and check the work.",
    analogy: "Managing a fast junior engineer: give a clear brief, small tasks and review everything before it ships.",
    ideas: [
      { heading: "Plan, then build", body: "Agree on a plan before code. Small slices are easier to verify." },
      { heading: "Verify independently", body: "Ask for evidence: tests, outputs, diffs. Do not accept it works." },
      { heading: "Guardrails", body: "Permissions, hooks and reviews limit what an agent can break." },
      { heading: "Context hygiene", body: "Keep instructions short, current and in files the agent actually reads." },
    ],
    practice: "Give an agent one small task with an explicit definition of done, and check that definition yourself.",
  },
  engineering: {
    title: "Engineering practice",
    eli5: "The habits that keep software changeable and safe as it grows: security, testing, reviews and careful handling of data and access.",
    analogy: "Building codes: not exciting, but they stop the building from falling down.",
    ideas: [
      { heading: "Authorize where it matters", body: "Check permissions in the handler that does the work, not only in the page that links to it." },
      { heading: "Never trust input", body: "Anything from a user or a webhook must be validated and checked for who sent it." },
      { heading: "Test what hurts", body: "Prioritise tests for money, access and data writes, and make sure a test fails when the code is wrong." },
      { heading: "Small, reviewable changes", body: "Small changes are easier to review, ship and undo." },
    ],
    practice: "Pick one endpoint and ask who is allowed to call it, then prove it with a test for someone who is not.",
  },
};
