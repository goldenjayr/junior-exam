import type { QuizIllustration } from "./types.ts";
import type { QuizDiagramKey } from "./diagram-keys.ts";

/**
 * Diagrams shown after a question is answered, next to its explanation.
 * They may show the answer, so they never appear with the prompt.
 * One diagram usually teaches several questions — keep the mapping here.
 */
const groups: { diagram: QuizDiagramKey; alt: string; caption: string; ids: number[] }[] = [
  {
    diagram: "event-loop",
    alt: "Call stack fed by a microtask queue that is drained completely, then one task from the task queue",
    caption: "After sync code: drain every microtask, then run one task, repeat",
    ids: [9, 15, 303, 306, 308, 310, 311, 312, 313, 173],
  },
  {
    diagram: "node-event-loop",
    alt: "Node event loop phases timers, pending, poll, check, close, with nextTick and microtasks drained after each callback",
    caption: "Node drains nextTick, then microtasks, after every callback; blocking code stalls all phases",
    ids: [155, 160, 171],
  },
  {
    diagram: "react-render-cycle",
    alt: "React trigger, render, commit, paint and effects, with setState in an effect looping back to render",
    caption: "Render reads a state snapshot; effects run after paint and can trigger another render",
    ids: [99, 105, 113, 114, 117],
  },
  {
    diagram: "references",
    alt: "Two names pointing to one object, and a spread copy whose nested object is still shared",
    caption: "Variables hold references; a shallow copy still shares nested objects",
    ids: [30, 100, 112, 276, 295, 305],
  },
  {
    diagram: "box-model",
    alt: "Margin outside the border, padding between border and content",
    caption: "margin › border › padding › content",
    ids: [183, 192, 193, 196],
  },
  {
    diagram: "cascade",
    alt: "Cascade steps: origin and importance, then layers, then specificity, then source order",
    caption: "Each step only breaks ties left by the one above it",
    ids: [75, 82, 181, 185, 189, 195, 202],
  },
  {
    diagram: "server-client-boundary",
    alt: "A page Server Component rendering a 'use client' Cart; Cart's imports become client code, while Reviews passed as children stays server",
    caption: "'use client' marks an entry point; imports join the client bundle, children passed in stay on the server",
    ids: [350, 351, 361, 387],
  },
  {
    diagram: "swr-timeline",
    alt: "After data changes, stale-while-revalidate serves the old page once while rebuilding; updateTag makes the next request wait for fresh data",
    caption: "Stale-while-revalidate vs immediate expiry for the first request after a change",
    ids: [357, 382, 388],
  },
  {
    diagram: "ppr-shell",
    alt: "A page with a static prerendered shell and a dashed Suspense hole streamed at request time",
    caption: "Static shell from cache; per-user parts stream inside Suspense",
    ids: [358, 385, 392],
  },
  {
    diagram: "tool-trust-boundary",
    alt: "Untrusted text flows into the model, which proposes tool calls; your tool handler checks permission before touching data",
    caption: "The model only proposes; your handler decides",
    ids: [406, 407],
  },
  {
    diagram: "rag-pipeline",
    alt: "Docs are chunked, embedded and indexed ahead of time; per question, top chunks are retrieved into the prompt and the answer cites them",
    caption: "Index ahead of time, retrieve per question",
    ids: [404, 410, 412],
  },
  {
    diagram: "context-window",
    alt: "One request: a cacheable instructions-and-docs prefix, then history, the question, and reserved output",
    caption: "Each request is all the model sees; keep the static part first for caching",
    ids: [403, 409],
  },
  {
    diagram: "agent-loop",
    alt: "Goal, plan, slice, verify, encode, with a loop from verify back to the next slice",
    caption: "Small verified slices; lessons go into the instructions file",
    ids: [415, 416, 417, 418],
  },
  {
    diagram: "n-plus-one",
    alt: "A query inside a loop makes 101 round trips; batching with WHERE id IN makes 2",
    caption: "Same data: 101 round trips vs 2",
    ids: [245],
  },
  {
    diagram: "queue-retry",
    alt: "API enqueues work; a worker retries with backoff, dead-letters after N tries, and checks an idempotency store first",
    caption: "Queues retry, so side effects must be idempotent",
    ids: [223, 346],
  },
  {
    diagram: "waterfall-parallel",
    alt: "Three sequential 300 ms awaits take 900 ms; started together with Promise.all they take 300 ms",
    caption: "Independent awaits in sequence add up; together they cost the slowest one",
    ids: [362],
  },
  {
    diagram: "expand-contract",
    alt: "Five migration steps: expand, dual-write, backfill, read new, contract; the old column is dropped only at the end",
    caption: "Every step keeps old and new app versions working",
    ids: [257, 372, 375],
  },
  {
    diagram: "index-vs-seqscan",
    alt: "An index scan walks a B-tree to matching rows in order; a sequential scan reads every row and then sorts",
    caption: "An index reads a few pages in order; a seq scan reads everything",
    ids: [215, 216],
  },
  {
    diagram: "button-hierarchy",
    alt: "Six equal primary buttons beside one primary button with the rest as secondary and ghost buttons",
    caption: "Emphasis is relative: one primary action per view",
    ids: [393],
  },
  {
    diagram: "ui-states",
    alt: "A list screen in its loading, empty, error and populated states",
    caption: "Agents build the happy path; ask for the other states",
    ids: [394],
  },
  {
    diagram: "spacing-scale",
    alt: "Cards with ragged one-off padding beside cards using one spacing token, with a spacing scale ruler",
    caption: "One token keeps edges aligned",
    ids: [395],
  },
  {
    diagram: "placeholder-label",
    alt: "A field using a placeholder as its label loses the prompt once typing starts; a real label stays",
    caption: "A placeholder disappears; a label stays",
    ids: [396],
  },
  {
    diagram: "token-layers",
    alt: "Components use semantic tokens, which map to colour values that a theme swaps in one place",
    caption: "Components name roles; themes change values",
    ids: [397],
  },
  {
    diagram: "optimistic-ui",
    alt: "A like button waiting 800 milliseconds for the server versus updating at once and reconciling later",
    caption: "Same round trip, felt very differently",
    ids: [398],
  },
  {
    diagram: "validation-timing",
    alt: "Validation errors stay hidden at page load and while typing, and appear beside the field on blur or submit",
    caption: "Show errors after the user has had a chance to act",
    ids: [401],
  },
  {
    diagram: "gallery-wrap",
    alt: "A grid keeps last-row cards at the track width while wrapping flexbox stretches the leftover cards",
    caption: "Grid keeps equal tracks; each flex line fills itself",
    ids: [184],
  },
  {
    diagram: "box-sizing",
    alt: "The same width, padding and border sizes under content-box (130px total) and border-box (100px total), with margin outside",
    caption: "Which sizes are included in the width",
    ids: [187, 204],
  },
  {
    diagram: "positioning",
    alt: "An absolutely positioned box measured from its positioned ancestor, and a fixed box measured from the viewport",
    caption: "absolute follows the nearest positioned ancestor; fixed follows the viewport",
    ids: [190],
  },
  {
    diagram: "container-query",
    alt: "Two cards on one wide screen, one in a narrow slot and one in a wide slot, each reacting to its own container",
    caption: "A card should react to its own space",
    ids: [191],
  },
  {
    diagram: "grid-tracks",
    alt: "Three grid columns where a long URL stretches a 1fr column but not a minmax(0, 1fr) column",
    caption: "1fr can't shrink below its content; minmax(0, 1fr) can",
    ids: [198],
  },
  {
    diagram: "flex-axes",
    alt: "A row and a column flex container with the main and cross axes labelled",
    caption: "justify-* follows the main axis, align-* the cross axis",
    ids: [200, 77],
  },
  {
    diagram: "breakpoints",
    alt: "A ruler of Tailwind's default breakpoints from sm to 2xl, with md and wider highlighted",
    caption: "Breakpoint variants are min-widths",
    ids: [63, 69, 76],
  },
  {
    diagram: "flex-overflow",
    alt: "A flex row where a long name pushes the timestamp out of the card, and the fixed row where the name truncates",
    caption: "Flex items default to min-width: auto",
    ids: [68],
  },
  {
    diagram: "touch-target",
    alt: "A 24 pixel square and a 44 pixel square compared as touch targets",
    caption: "24px is the minimum; 44px is comfortable",
    ids: [73],
  },
  {
    diagram: "flex-math",
    alt: "A 424 pixel container split into two flex-1 items of 164 pixels and one 96 pixel item",
    caption: "flex-1 splits the leftover space equally",
    ids: [84],
  },
  {
    diagram: "heading-outline",
    alt: "Headings jumping from h1 to h4 beside a proper h1 then h2 outline sized with CSS",
    caption: "Levels are structure; size belongs in CSS",
    ids: [122],
  },
  {
    diagram: "landmarks",
    alt: "A page wireframe with header, nav, main, aside and footer as landmarks, and article and section as non-landmarks",
    caption: "Which elements become landmarks",
    ids: [124, 126, 142],
  },
  {
    diagram: "label-for",
    alt: "A label whose for attribute has no matching id, beside one that matches the input's id",
    caption: "for points at an id, not a name",
    ids: [125],
  },
  {
    diagram: "accessible-name",
    alt: "The order accessible name sources win, from aria-labelledby down to placeholder, and an icon button named by aria-label",
    caption: "Where an accessible name comes from",
    ids: [123, 136, 143],
  },
  {
    diagram: "layout-shift",
    alt: "A page where text jumps down when an image without dimensions loads, beside one where space is reserved",
    caption: "Reserve the image's space with width and height",
    ids: [137],
  },
  {
    diagram: "stale-closure",
    alt: "An interval callback that closed over the first render's now, so every tick sets the same value",
    caption: "An effect with [] keeps the first render's values",
    ids: [93],
  },
  {
    diagram: "key-reconcile",
    alt: "A list keyed by index keeps its first row's tick after a todo is added at the top, while a list keyed by id moves the tick with its row",
    caption: "React matches rows by key",
    ids: [95],
  },
  {
    diagram: "rerender-tree",
    alt: "A parent re-rendering from a state change, with a child receiving a new prop, a memoised child with the same props skipped, and a context reader re-rendering",
    caption: "What schedules a render, and what doesn't",
    ids: [96],
  },
  {
    diagram: "memo-props",
    alt: "memo compares each prop with Object.is: an inline arrow function is new every render so the row re-renders, while useCallback keeps it equal",
    caption: "A fresh function breaks memo",
    ids: [115],
  },
  {
    diagram: "lift-state",
    alt: "Two siblings each holding their own filter drifting apart, versus one parent owning the filter and passing it down as props",
    caption: "One source of truth in the parent",
    ids: [106],
  },
  {
    diagram: "hook-state",
    alt: "Two components calling the same custom hook, each getting its own state and listeners",
    caption: "A custom hook shares logic, not state",
    ids: [118],
  },
  {
    diagram: "narrowing-flow",
    alt: "A union narrowed by checking a literal discriminant into one member per branch, versus a string discriminant that rules nothing out",
    caption: "Narrowing needs literal discriminants",
    ids: [35, 57],
  },
  {
    diagram: "type-erasure",
    alt: "A pipeline from app.ts through tsc to app.js and the runtime, with types checked only at compile time and erased from the output",
    caption: "Types exist only at compile time",
    ids: [39, 40],
  },
  {
    diagram: "type-lattice",
    alt: "Two stacks of types from unknown down to never or a literal object, each assignable to the one above",
    caption: "Fewer values fit as you go down",
    ids: [45, 46, 326],
  },
  {
    diagram: "utility-types",
    alt: "A User type and the shapes produced by Pick, Omit, Partial and Readonly",
    caption: "One type, four derived shapes",
    ids: [50, 56, 323, 330],
  },
  {
    diagram: "closure-loop",
    alt: "A var loop where all timers share one i that ends at 3, versus a let loop where each timer has its own i",
    caption: "var shares one binding; let makes one per iteration",
    ids: [301],
  },
  {
    diagram: "this-binding",
    alt: "How the way a function is called decides this: method call gives the object, a copied method or function callback gives undefined, an arrow keeps the enclosing this",
    caption: "this depends on how it is called",
    ids: [302, 5],
  },
  {
    diagram: "async-foreach",
    alt: "forEach with an async callback starts every save and logs immediately, while Promise.all waits for the slowest save",
    caption: "forEach ignores the promises it creates",
    ids: [21],
  },
  {
    diagram: "try-catch-await",
    alt: "Returning a promise without await leaves the try before it rejects, while return await keeps the rejection inside the try",
    caption: "Without await, catch never runs",
    ids: [22],
  },
  {
    diagram: "slice-indexes",
    alt: "Five items with positive and negative indexes, the slice 1:4 covering b, c, d and -2: covering d and e",
    caption: "A slice starts at the first index and stops before the second",
    ids: [275],
  },
  {
    diagram: "equal-vs-identity",
    alt: "Two names pointing at two separate lists with equal contents, so == is true and is is false",
    caption: "Equal contents are not the same object",
    ids: [273],
  },
  {
    diagram: "left-join-rows",
    alt: "A LEFT JOIN of users and orders where a WHERE on the orders table removes the unmatched user and the refunded order",
    caption: "A WHERE on the right table turns a LEFT JOIN into an INNER JOIN",
    ids: [213, 229],
  },
  {
    diagram: "join-fan-out",
    alt: "Joining users to orders repeats a user's credit once per order, so the sum is 250 instead of 150",
    caption: "Aggregate before joining",
    ids: [235],
  },
  {
    diagram: "sql-order",
    alt: "The logical evaluation order of a SELECT from FROM through WHERE, GROUP BY, HAVING, SELECT, ORDER BY and LIMIT",
    caption: "Where each clause runs explains aliases and aggregates",
    ids: [226, 211],
  },
  {
    diagram: "offset-keyset",
    alt: "OFFSET reads and discards 100,000 rows to reach a deep page, while keyset pagination seeks straight to it",
    caption: "Deep OFFSET pages get slower; keyset stays flat",
    ids: [220],
  },
  {
    diagram: "skip-locked",
    alt: "Two workers claiming jobs, where the second skips the job locked by the first and takes the next free one",
    caption: "SKIP LOCKED passes over rows another worker holds",
    ids: [227],
  },
  {
    diagram: "txn-abort",
    alt: "A PostgreSQL transaction where one failed statement aborts everything after it and COMMIT becomes a ROLLBACK",
    caption: "After one error the transaction is dead",
    ids: [222],
  },
  {
    diagram: "relation-on-delete",
    alt: "A User and Post relation with the foreign key on Post, and what Restrict, Cascade and SetNull do when a user is deleted",
    caption: "The foreign key sits on the many side; onDelete decides what happens to children",
    ids: [249, 258, 263],
  },
  {
    diagram: "composite-unique",
    alt: "A composite unique key allowing the same slug in different workspaces, versus a single-column unique that refuses it",
    caption: "Scope uniqueness with the columns that define the scope",
    ids: [253, 262],
  },
  {
    diagram: "pool-pileup",
    alt: "A new Prisma client on every hot reload piling up connection pools, versus one client cached on globalThis",
    caption: "Reuse one client in development",
    ids: [241],
  },
  {
    diagram: "render-timeline",
    alt: "A grid of SSG, ISR, SSR and CSR showing whether the HTML is made at build time, on the server or in the browser",
    caption: "Each strategy is defined by when the HTML is made",
    ids: [381, 383, 384, 391],
  },
  {
    diagram: "hydration-timeline",
    alt: "A page whose HTML is visible but inert until JavaScript loads and React hydrates it",
    caption: "The dead window before hydration",
    ids: [386],
  },
  {
    diagram: "sticky-sessions",
    alt: "Sessions kept in one instance's memory so a request landing on another instance looks logged out, versus a shared session store",
    caption: "Share the session store, not the instance",
    ids: [341],
  },
  {
    diagram: "probes",
    alt: "During a 40 second warm-up the liveness probe keeps passing while the readiness probe fails to keep traffic away",
    caption: "Readiness gates traffic; liveness triggers restarts",
    ids: [373, 379],
  },
  {
    diagram: "middleware-pipeline",
    alt: "An Express request passing through the body parser, auth and the route, with errors skipping to a four-argument error handler",
    caption: "Middleware runs in registration order",
    ids: [165, 175],
  },
  {
    diagram: "task-graph",
    alt: "Four tasks split across agents with the dependent migration and endpoint run in order and the two unrelated tasks in parallel",
    caption: "Parallelise only what is independent",
    ids: [420],
  },
  {
    diagram: "public-env",
    alt: "One Docker image built with a public environment value inlined into its bundle, so both staging and production browsers see the same value",
    caption: "NEXT_PUBLIC values are frozen at build time",
    ids: [353, 354, 359],
  },
];

export const explainDiagrams = new Map<number, QuizIllustration>();
for (const { diagram, alt, caption, ids } of groups)
  for (const id of ids) {
    if (explainDiagrams.has(id)) throw new Error(`q${id} has two explain diagrams`);
    explainDiagrams.set(id, { kind: "svg", diagram, alt, caption });
  }
