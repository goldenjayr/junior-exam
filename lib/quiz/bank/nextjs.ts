import type { QuizQuestion } from "../types.ts";

export const nextjsQuestions: QuizQuestion[] = [
  {
    id: 349,
    type: "single",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "In Next.js 16, `middleware.ts` was renamed to Proxy (`proxy.ts`).\n\nWhen does Proxy run, and on which runtime?",
    options: [
      { id: "b", label: "Before the matched route renders, on the Edge runtime only" },
      { id: "c", label: "After the route renders, to post-process the HTML response" },
      { id: "d", label: "In the browser, just before a client-side navigation starts" },
      { id: "a", label: "Before the matched route renders, on the Node.js runtime" },
    ],
    correctId: "a",
    explanation:
      "Next.js 16 renamed Middleware to Proxy; it runs on the server before matched routes render, for redirects, rewrites and headers. Unlike old Middleware it uses the Node.js runtime and the runtime can't be changed; staying on Edge means keeping the deprecated middleware.ts.",
    illustration: {
      kind: "svg",
      diagram: "nextjs-layers",
      blankFocus: true,
      alt: "Browser, highlighted middle layer, server, and data layers",
      caption: "Where does Proxy run?",
    },
  },
  {
    id: 350,
    type: "single",
    topic: "nextjs",
    difficulty: "easy",
    prompt: "What is a main benefit of React Server Components in the App Router?",
    options: [
      { id: "c", label: "They re-render faster in the browser after state changes" },
      { id: "d", label: "Their rendered output is cached at the CDN automatically" },
      { id: "a", label: "They fetch data on the server and their code stays out of the bundle" },
      { id: "b", label: "They can use useState and useEffect without any hydration cost" },
    ],
    correctId: "a",
    explanation:
      "Server Components run only on the server, so they can read data directly and their code (and dependencies) never ships to the browser. They don't re-render in the browser at all and can't use state or effects, which is the job of Client Components.",
  },
  {
    id: 351,
    type: "boolean",
    topic: "nextjs",
    difficulty: "easy",
    prompt:
      "A component that calls useState must run as a Client Component: either its own file has \"use client\", or it is imported from a file that does.",
    correct: true,
    explanation:
      "\"use client\" marks a boundary: that file and everything it imports join the client module graph, so a hook-using component inside it works without its own directive. Rendering the same component directly from a Server Component, with no client file in between, fails.",
  },
  {
    id: 352,
    type: "single",
    topic: "nextjs",
    difficulty: "medium",
    prompt:
      "When is a Route Handler (app/.../route.ts) the right tool, rather than a Server Action or a direct data call in a Server Component?",
    options: [
      { id: "a", label: "When an outside caller, like a Stripe webhook, needs a stable HTTP URL" },
      { id: "b", label: "When a form in your own app saves data and then re-renders the page" },
      { id: "c", label: "When a Server Component needs to read rows from your database" },
      { id: "d", label: "When signed-out users must be redirected before any route renders" },
    ],
    correctId: "a",
    explanation:
      "Route Handlers expose real HTTP endpoints for callers outside your React tree: webhooks, mobile apps, third parties. Your own forms are simpler as Server Actions, Server Components should query data directly, and pre-render redirects belong in Proxy.",
    illustration: {
      kind: "svg",
      diagram: "nextjs-layers",
      alt: "Browser, proxy, server, and data layers in a Next.js request",
      caption: "Route Handlers live in the server layer, next to Server Components",
    },
  },
  {
    id: 353,
    type: "single",
    topic: "nextjs",
    difficulty: "medium",
    prompt:
      "You build one Docker image, then deploy it to staging and production with different NEXT_PUBLIC_API_URL values. What does client-side code see?",
    options: [
      { id: "b", label: "Each environment's own value, read when the server starts" },
      { id: "c", label: "The current value, fetched from the server on each page load" },
      { id: "d", label: "Nothing: the build fails until the variable is set per deploy" },
      { id: "a", label: "The value that was set when next build ran, in both environments" },
    ],
    correctId: "a",
    explanation:
      "NEXT_PUBLIC_ values are inlined into the JavaScript bundle at build time, so one image carries one frozen value everywhere. Expecting it to change per environment at startup is the classic trap; for runtime config, read the value on the server and pass it down.",
  },
  {
    id: 354,
    type: "multi",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "Which values must stay server-only (never NEXT_PUBLIC_)? (select all that apply)",
    options: [
      { id: "a", label: "Database connection URL" },
      { id: "b", label: "Private third-party API secret" },
      { id: "c", label: "Stripe publishable key (pk_...)" },
      { id: "d", label: "Stripe secret key (sk_...)" },
      { id: "e", label: "Public marketing site URL" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "Anything that grants access (database URLs, API secrets, Stripe secret keys) must never reach the browser. Stripe's publishable key is designed to be public, so the 'Stripe' name alone doesn't make a value secret.",
  },
  {
    id: 355,
    type: "match",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "Match each Next.js piece to its role.",
    left: [
      { id: "l1", label: "Server Component" },
      { id: "l2", label: "Client Component" },
      { id: "l3", label: "Proxy (proxy.ts)" },
      { id: "l4", label: "Route Handler" },
    ],
    right: [
      { id: "r1", label: "Render and fetch data on the server by default" },
      { id: "r2", label: "Use browser APIs and React state hooks" },
      { id: "r3", label: "Run before routes render for redirects/headers" },
      { id: "r4", label: "Handle HTTP methods as an endpoint" },
    ],
    pairs: { l1: "r1", l2: "r2", l3: "r3", l4: "r4" },
    explanation:
      "Knowing which piece owns which job prevents leaked secrets and bloated bundles. Proxy and Route Handlers both see raw requests, but Proxy runs in front of every matched route to redirect or rewrite, while a Route Handler is the endpoint itself.",
  },
  {
    id: 356,
    type: "order",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "Order a typical App Router data path (first → last).",
    items: [
      { id: "browser", label: "Browser request" },
      { id: "middleware", label: "Proxy (proxy.ts)" },
      { id: "rsc", label: "Server Component / route" },
      { id: "db", label: "Database / external API" },
    ],
    correctOrder: ["browser", "middleware", "rsc", "db"],
    explanation:
      "Proxy sits in front of matched routes and can short-circuit with a redirect or response. Otherwise the request reaches the Server Component or Route Handler, which is where data sources should be called, not from Proxy.",
    illustration: {
      kind: "svg",
      diagram: "nextjs-layers",
      blankLabels: true,
      alt: "Four unlabeled Next.js request layers left to right",
      caption: "Match each step to positions 1→4",
    },
  },
  {
    id: 357,
    type: "single",
    topic: "nextjs",
    difficulty: "medium",
    prompt:
      "A page is cached with a 1-hour revalidate window (ISR). A visitor arrives 61 minutes after it was last generated. What do they get?",
    options: [
      { id: "b", label: "A blocking render: they wait while fresh data is fetched" },
      { id: "c", label: "The stale page, which stays stale until the next deploy" },
      { id: "d", label: "A fresh page, regenerated by a timer at the 60-minute mark" },
      { id: "a", label: "The stale page, while a fresh one regenerates in the background" },
    ],
    correctId: "a",
    explanation:
      "Revalidation is stale-while-revalidate: the first request after the window still gets the cached page instantly and triggers a background regeneration for later visitors. It is not a timer, so nothing regenerates until a request arrives.",
    illustration: {
      kind: "svg",
      diagram: "cache-layers",
      alt: "Cache layers with freshness concerns",
      caption: "Revalidate = freshness policy",
    },
  },
  {
    id: 358,
    type: "boolean",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "A page that reads searchParams can still be fully prerendered at build time as static HTML.",
    correct: false,
    explanation:
      "searchParams only exist at request time, so whatever reads them must render per request. With Cache Components you can still prerender the rest of the page as a static shell by putting the searchParams reader inside <Suspense>.",
  },
  {
    id: 359,
    type: "single",
    topic: "nextjs",
    difficulty: "hard",
    prompt:
      "A Stripe secret key shipped as NEXT_PUBLIC_STRIPE_SECRET and was live in production for a week. You rename it to STRIPE_SECRET and redeploy. What else must you do?",
    options: [
      { id: "d", label: "Add the old bundle paths to robots.txt so they aren't indexed" },
      { id: "a", label: "Rotate the key in Stripe, because it was already in public bundles" },
      { id: "b", label: "Nothing more, because the new build no longer contains the key" },
      { id: "c", label: "Purge the CDN cache so the old JavaScript bundles disappear" },
    ],
    correctId: "a",
    explanation:
      "Once a secret has been served in a public bundle, anyone may have copied it, so the only real fix is to revoke and rotate it. Purging the CDN feels thorough, but it can't reach copies in browsers, proxies, archives or an attacker's notes.",
  },
  {
    id: 360,
    type: "single",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "Which job belongs in Proxy (proxy.ts)?",
    options: [
      { id: "a", label: "Redirect signed-out users away from /dashboard based on a session cookie" },
      { id: "b", label: "Check the user owns an invoice before a Server Action deletes it" },
      { id: "c", label: "Load the user's full profile from the database on every request" },
      { id: "d", label: "Cache upstream API responses with fetch and next.revalidate" },
    ],
    correctId: "a",
    explanation:
      "Proxy is for fast, optimistic checks like cookie-based redirects; it is not meant for slow data fetching, and fetch caching options have no effect there. Real authorization, like invoice ownership, must be checked inside the Server Action itself, because matcher changes can silently remove Proxy coverage.",
    illustration: {
      kind: "svg",
      diagram: "request-path",
      alt: "Proxy hop before the application",
      caption: "Proxy work should stay light",
    },
  },
  {
    id: 361,
    type: "fill",
    topic: "nextjs",
    difficulty: "easy",
    prompt:
      "A Server Component renders <button onClick={...}> and Next.js throws an error. You move the button into its own component file. What directive goes at the top of that file? (two words)",
    accept: [
      "use client",
      '"use client"',
      "'use client'",
      "use client;",
      '"use client";',
      "'use client';",
    ],
    placeholder: "use ...",
    explanation:
      "Event handlers can't be passed from Server Components because functions aren't serializable, so the interactive piece needs \"use client\" at the top of its file. Keep that boundary small (just the button) instead of marking the whole page as client code.",
  },
  {
    id: 362,
    type: "single",
    topic: "nextjs",
    difficulty: "medium",
    prompt:
      "A Server Component awaits getUser(), then getOrders(), then getRecs(). None depends on another, and each takes 300 ms, so the page waits ~900 ms. Best fix?",
    options: [
      { id: "c", label: "Wrap each await in its own try/catch so they run concurrently" },
      { id: "d", label: "Add 'use cache' to the page so the first request is fast too" },
      { id: "a", label: "Start all three calls, then await them together with Promise.all" },
      { id: "b", label: "Move the three calls into a Client Component with useEffect" },
    ],
    correctId: "a",
    explanation:
      "Sequential awaits create a waterfall; starting independent requests together and awaiting Promise.all cuts the wait to the slowest one (~300 ms). 'use cache' only helps later requests, and moving fetching to useEffect adds a client round trip after hydration.",
  },
  {
    id: 363,
    type: "multi",
    topic: "nextjs",
    difficulty: "medium",
    prompt: "Which are valid ways to run a Next.js 16 app in production? (select all that apply)",
    options: [
      { id: "a", label: "A long-running Node.js server (next start), e.g. in Docker" },
      { id: "b", label: "Serverless functions on a platform with a Next.js adapter" },
      { id: "c", label: "A static export of a site that uses no server-only features" },
      { id: "d", label: "A static export of an app that relies on Server Actions and Proxy" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Next.js runs as a Node server, in Docker, on adapter-based platforms, or as plain static files. A static export has no server, so features like Server Actions, Proxy, cookies and ISR are unsupported there.",
  },
  {
    id: 364,
    type: "boolean",
    topic: "nextjs",
    difficulty: "easy",
    prompt:
      "The recommended way for a Server Component to load data is to fetch('/api/...') from your own Route Handler.",
    correct: false,
    explanation:
      "Server Components already run on the server, so they should call the data source directly. Going through your own Route Handler adds an extra HTTP round trip, and for pages prerendered at build time it fails because no server is listening yet.",
  },
];
