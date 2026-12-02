import type { QuizQuestion } from "../types.ts";

/** Rendering strategies & platform decisions — scenario-first (ids 381–392). */
export const renderingQuestions: QuizQuestion[] = [
  {
    id: 381,
    type: "single",
    topic: "rendering",
    difficulty: "easy",
    prompt:
      "A marketing landing page changes about once a month and must load as fast as possible worldwide. Best default?",
    options: [
      { id: "b", label: "SSR on every request" },
      { id: "a", label: "SSG — prerender at build and serve from a CDN" },
      { id: "c", label: "CSR — ship an empty HTML shell and fetch content in the browser" },
      { id: "d", label: "A long-polling WebSocket" },
    ],
    correctId: "a",
    explanation:
      "Content that rarely changes should be built once and cached at the edge. SSR adds server work per request for no benefit; CSR hurts first paint and SEO.",
  },
  {
    id: 382,
    type: "single",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "An e-commerce site has 50,000 product pages. Prices change a few times a day; a full rebuild takes 40 minutes. Which fits best?",
    options: [
      { id: "c", label: "SSG everything and rebuild on every price change" },
      { id: "d", label: "CSR everything so the HTML is always tiny" },
      { id: "a", label: "ISR — prerender, then revalidate per page (time-based or on-demand)" },
      { id: "b", label: "Put all products in one huge page" },
    ],
    correctId: "a",
    explanation:
      "ISR keeps the speed of static pages but regenerates individual pages after a revalidate window or when you call revalidateTag/revalidatePath — no full rebuild.",
  },
  {
    id: 383,
    type: "single",
    topic: "rendering",
    difficulty: "easy",
    prompt:
      "A dashboard shows the signed-in user's private bank balance. Which rendering approach is the right baseline?",
    options: [
      { id: "b", label: "SSG — prerender each user's balance at build time" },
      { id: "c", label: "Cache the HTML at the CDN for one hour for everyone" },
      { id: "d", label: "Put the balance in a public static JSON file" },
      { id: "a", label: "Dynamic (request-time) rendering, never shared-cached" },
    ],
    correctId: "a",
    explanation:
      "Per-user, sensitive data must be rendered per request and must not land in a shared cache. Shared caching personal data is a data leak.",
  },
  {
    id: 384,
    type: "match",
    topic: "rendering",
    difficulty: "medium",
    prompt: "Match each strategy to when the HTML is produced.",
    left: [
      { id: "ssg", label: "SSG" },
      { id: "ssr", label: "SSR" },
      { id: "isr", label: "ISR" },
      { id: "csr", label: "CSR" },
    ],
    right: [
      { id: "build", label: "Once, at build time" },
      { id: "request", label: "On every request, on the server" },
      { id: "stale", label: "At build, then regenerated in the background after it goes stale" },
      { id: "browser", label: "In the browser, after JavaScript loads" },
    ],
    pairs: { ssg: "build", ssr: "request", isr: "stale", csr: "browser" },
    explanation:
      "The core question for every strategy is *when* and *where* HTML gets made — everything else (speed, freshness, cost) follows from that.",
  },
  {
    id: 385,
    type: "boolean",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "In modern Next.js, one page can have a static shell that loads instantly while a dynamic section streams in afterwards.",
    correct: true,
    explanation:
      "Partial Prerendering / Cache Components move the static-vs-dynamic boundary from the route to the component. Wrap dynamic parts in <Suspense> and they stream into the prerendered shell.",
  },
  {
    id: 386,
    type: "single",
    topic: "rendering",
    difficulty: "medium",
    prompt: "What does 'hydration' mean?",
    options: [
      { id: "c", label: "Compressing images before upload" },
      { id: "a", label: "React attaching event handlers and state to server-rendered HTML in the browser" },
      { id: "d", label: "Filling a database with seed data" },
      { id: "b", label: "Refreshing a CDN cache" },
    ],
    correctId: "a",
    explanation:
      "Server HTML is visible but inert until the JS loads and React hydrates it. Less client JS = faster interactivity, which is why Server Components help.",
  },
  {
    id: 387,
    type: "multi",
    topic: "rendering",
    difficulty: "medium",
    prompt: "Which are good reasons to make something a Server Component? (pick all)",
    options: [
      { id: "a", label: "It reads from the database or uses a secret key" },
      { id: "b", label: "It needs onClick and useState" },
      { id: "c", label: "It renders a large dependency (e.g. markdown parser) you don't want in the client bundle" },
      { id: "d", label: "It reads window.localStorage" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Server Components keep secrets and heavy libraries on the server. Interactivity (state, events) and browser APIs need a Client Component.",
  },
  {
    id: 388,
    type: "single",
    topic: "rendering",
    difficulty: "hard",
    prompt:
      "An editor publishes a blog post and expects it live within seconds, but the page uses time-based revalidation of 1 hour. Best fix?",
    options: [
      { id: "b", label: "Lower revalidate to 1 second for every page" },
      { id: "c", label: "Switch the blog to CSR" },
      { id: "d", label: "Tell editors to wait an hour" },
      { id: "a", label: "Keep the long window and call on-demand revalidation (revalidateTag/revalidatePath) from the publish action" },
    ],
    correctId: "a",
    explanation:
      "On-demand revalidation invalidates exactly what changed when it changes. A 1-second window re-renders constantly for no reason.",
  },
  {
    id: 389,
    type: "single",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "Why would you run logic at the edge (close to the user) instead of in a central Node server?",
    options: [
      { id: "a", label: "Low-latency, lightweight work like redirects, geo routing, or auth gating" },
      { id: "b", label: "Heavy database transactions against a single-region DB" },
      { id: "c", label: "Long-running video encoding" },
      { id: "d", label: "Because edge runtimes support every Node API" },
    ],
    correctId: "a",
    explanation:
      "Edge shines for fast, small decisions near the user. Work that talks to a single-region database a lot often gets *slower* at the edge because every query crosses the world.",
  },
  {
    id: 390,
    type: "order",
    topic: "rendering",
    difficulty: "medium",
    prompt: "Order a typical cached page request from the user outward to the source of truth.",
    items: [
      { id: "browser", label: "Browser cache" },
      { id: "cdn", label: "CDN / edge cache" },
      { id: "server", label: "App server render (with data cache)" },
      { id: "db", label: "Database" },
    ],
    correctOrder: ["browser", "cdn", "server", "db"],
    explanation:
      "Each layer is a chance to answer without going further. When debugging 'stale data', walk this list and ask which layer served it.",
  },
  {
    id: 391,
    type: "boolean",
    topic: "rendering",
    difficulty: "easy",
    prompt: "Client-side rendering (CSR) alone is usually the best choice for SEO-critical public pages.",
    correct: false,
    explanation:
      "Crawlers and link previews get an empty shell first. Prerender or server-render public, SEO-critical pages.",
  },
  {
    id: 392,
    type: "single",
    topic: "rendering",
    difficulty: "hard",
    prompt:
      "A product page is static except for a 'Recommended for you' rail that is personalized and slow. Best structure?",
    options: [
      { id: "c", label: "Make the whole page dynamic so the rail can render" },
      { id: "d", label: "Drop personalization" },
      { id: "b", label: "Render the whole page in the browser" },
      { id: "a", label: "Static shell + the rail inside <Suspense> as a dynamic, streamed section" },
    ],
    correctId: "a",
    explanation:
      "Keep what is shared static and fast; isolate the slow personal part behind a Suspense boundary so it streams without blocking the page.",
  },
];
