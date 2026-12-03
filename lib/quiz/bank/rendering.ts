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
      { id: "b", label: "SSR: render on every request so content is never stale" },
      { id: "a", label: "SSG: prerender at build time and serve the HTML from a CDN" },
      { id: "c", label: "CSR: send a minimal HTML shell and fetch content in the browser" },
      { id: "d", label: "CSR plus a service worker that caches the content after the first visit" },
    ],
    correctId: "a",
    explanation:
      "Content that changes monthly should be built once and served from edge caches, which is the fastest possible response. SSR is tempting for freshness, but it pays a server render on every request for content that almost never changes; CSR variants still make first-time visitors wait for JavaScript.",
  },
  {
    id: 382,
    type: "single",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "An e-commerce site has 50,000 product pages.\n\n- Pages must load fast and be indexable by search engines\n- Prices change a few times a day\n- A full site rebuild takes 40 minutes\n\nWhich rendering strategy fits best?",
    options: [
      { id: "c", label: "SSG: rebuild the whole site whenever any price changes" },
      { id: "d", label: "CSR: serve one shell and fetch product data in the browser" },
      { id: "a", label: "ISR (incremental static regeneration): prerender pages, then regenerate each on a timer or on demand" },
      { id: "b", label: "SSR: render every product page on each request" },
    ],
    correctId: "a",
    explanation:
      "ISR (or 'use cache' with cacheLife/cacheTag under Cache Components) keeps pages static and fast while regenerating only the pages that changed. SSR also stays fresh, but it re-renders 50,000 pages on every visit for data that changes a few times a day; full SSG rebuilds can't keep up with the 40-minute build.",
  },
  {
    id: 383,
    type: "single",
    topic: "rendering",
    difficulty: "easy",
    prompt:
      "A dashboard shows the signed-in user's private bank balance.\n\nWhich rendering approach is the right baseline?",
    options: [
      { id: "b", label: "SSG (static generation): prerender each user's dashboard at build time" },
      { id: "c", label: "SSR (server rendering), with the HTML cached at the CDN for 60 seconds" },
      { id: "d", label: "ISR (static pages rebuilt periodically) with a 60-second revalidate" },
      { id: "a", label: "Render on each request and keep it out of shared caches" },
    ],
    correctId: "a",
    explanation:
      "Per-user, sensitive data must be rendered per request and must never land in a cache that other users can hit. Caching SSR output at the CDN looks like a cheap speedup, but the next visitor could receive someone else's balance.",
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
      { id: "stale", label: "At build, then regenerated after it goes stale or is revalidated" },
      { id: "browser", label: "In the browser, after JavaScript loads" },
    ],
    pairs: { ssg: "build", ssr: "request", isr: "stale", csr: "browser" },
    explanation:
      "Every strategy is defined by when and where the HTML is made; speed, freshness and cost follow from that. SSR and ISR are easy to mix up because both run on the server, but ISR serves a cached copy and only re-renders when it is stale or revalidated.",
  },
  {
    id: 385,
    type: "boolean",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "A Next.js 16 app turns on Cache Components (the `cacheComponents` option in next.config).\n\nA page awaits `cookies()` at its top level, outside any `<Suspense>` boundary.\n\nTrue or false: Next.js simply renders the whole page dynamically.",
    correct: false,
    explanation:
      "With Cache Components, Next.js prerenders a static shell and requires runtime data like cookies() to sit inside <Suspense> (or uncached data to be marked 'use cache'); otherwise dev and build report an 'Uncached data was accessed outside of <Suspense>' error. Silently switching the whole route to dynamic was the older, route-level model.",
  },
  {
    id: 386,
    type: "single",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "A server-rendered page shows a 'Buy' button right away, but on slow phones clicking it does nothing for the first ~2 seconds, then it works. Most likely cause?",
    options: [
      { id: "c", label: "The CDN is still serving a stale copy of the page's HTML" },
      { id: "a", label: "React hasn't finished loading JS and hydrating that part of the page" },
      { id: "d", label: "The onClick runs on the server, so each click waits for a round trip" },
      { id: "b", label: "The button is a Server Component, so it can't handle clicks yet" },
    ],
    correctId: "a",
    explanation:
      "Server HTML is visible immediately but inert until the client JavaScript loads and React hydrates it by attaching event handlers. A Server Component button would never respond to clicks, not just for the first two seconds; shipping less client JS shortens this dead window.",
  },
  {
    id: 387,
    type: "multi",
    topic: "rendering",
    difficulty: "medium",
    prompt: "Which are good reasons to make a component a Server Component? (select all that apply)",
    options: [
      { id: "a", label: "It reads from the database or uses a secret API key" },
      { id: "b", label: "It needs onClick and useState to toggle a menu open" },
      { id: "c", label: "It uses a large library (e.g. a markdown parser) only to render" },
      { id: "d", label: "It reads window.localStorage to restore saved settings" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Server Components keep secrets and heavy render-only libraries on the server and out of the client bundle. State, event handlers and browser APIs like localStorage only exist in the browser, so those need a Client Component.",
  },
  {
    id: 388,
    type: "single",
    topic: "rendering",
    difficulty: "hard",
    prompt:
      "Blog posts are cached with `cacheTag('posts')`. The Publish button calls a Server Action that saves the post.\n\nThe editor must see the new post on their very next page load, not a stale copy.\n\nWhat should the action call after saving?",
    options: [
      { id: "b", label: "revalidateTag('posts', 'max')" },
      { id: "c", label: "cacheLife('seconds') on every post page" },
      { id: "d", label: "router.refresh() in the browser after the action" },
      { id: "a", label: "updateTag('posts')" },
    ],
    correctId: "a",
    explanation:
      "updateTag expires the tag immediately, so the next request waits for fresh data: built for read-your-own-writes in Server Actions. revalidateTag with 'max' is stale-while-revalidate, so the editor's next load can still get the old page; it is the right call for things like CMS webhooks in Route Handlers.",
  },
  {
    id: 389,
    type: "single",
    topic: "rendering",
    difficulty: "medium",
    prompt:
      "An API route runs 6 sequential queries against a Postgres database in one region. A teammate moves it to an edge runtime 'so it's faster for global users'. Most likely result?",
    options: [
      { id: "b", label: "Faster: code that runs closer to the user always responds sooner" },
      { id: "c", label: "Faster: the edge runtime runs the 6 queries in parallel for you" },
      { id: "a", label: "Slower: each of the 6 queries now crosses to the database's region" },
      { id: "d", label: "Same latency, but fewer cold starts, so slow requests disappear" },
    ],
    correctId: "a",
    explanation:
      "Edge wins for small decisions that need no far-away data, such as redirects or geo routing. Being close to the user only saves one hop, while every chatty database query now pays the long trip, and many Node database drivers don't run on edge runtimes at all.",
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
      "Each layer is a chance to answer without going further, so when debugging stale data, walk the list and ask which layer served it. A common trap: revalidateTag/revalidatePath clear the Next.js server cache, but a CDN keeps serving its copy until its own TTL expires or you purge it.",
  },
  {
    id: 391,
    type: "boolean",
    topic: "rendering",
    difficulty: "easy",
    prompt: "Client-side rendering (CSR) alone is usually the best choice for SEO-critical public pages.",
    correct: false,
    explanation:
      "Crawlers and link-preview bots receive an empty shell first, and many never run the JavaScript that fills it. Even search engines that do render JS index it later and less reliably, so prerender or server-render public, SEO-critical pages.",
  },
  {
    id: 392,
    type: "single",
    topic: "rendering",
    difficulty: "hard",
    prompt:
      "A product page is the same for every visitor except a 'Recommended for you' rail.\n\n- The rail is personalized: it reads the session cookie\n- The rail is slow to load\n- The app uses Next.js Cache Components\n\nHow should the page be structured?",
    options: [
      { id: "c", label: "Render the whole page per request so the rail can read the cookie" },
      { id: "d", label: "Mark the page 'use cache' and read the cookie inside the cached scope" },
      { id: "b", label: "Wrap the entire page in one <Suspense> so everything streams together" },
      { id: "a", label: "Prerender the page and stream the rail in its own <Suspense> boundary" },
    ],
    correctId: "a",
    explanation:
      "Keep the shared part in the prerendered shell and isolate the slow, personal rail behind its own Suspense boundary so it streams in without blocking the page. A 'use cache' scope cannot call cookies(), and caching personalized output would share it across users anyway.",
  },
];
