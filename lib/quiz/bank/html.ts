import type { QuizQuestion } from "../types.ts";

export const htmlQuestions: QuizQuestion[] = [
  {
    id: 121,
    type: "single",
    topic: "html",
    difficulty: "easy",
    prompt:
      "A screen reader reads your English page with a French voice and pronunciation. What is most likely missing or wrong?",
    options: [
      { id: "b", label: "The <meta charset=\"utf-8\"> tag in the head" },
      { id: "a", label: "The lang attribute on the <html> element" },
      { id: "c", label: "The hreflang attribute on the <link> tags" },
      { id: "d", label: "A translate=\"no\" attribute on the <body>" },
    ],
    correctId: "a",
    explanation:
      "Screen readers pick voice and pronunciation from `lang` (WCAG 3.1.1), so a missing or copied `lang=\"fr\"` causes exactly this. charset only controls how bytes decode into characters, and hreflang tells search engines about alternate-language pages.",
  },
  {
    id: 122,
    type: "single",
    topic: "html",
    difficulty: "easy",
    prompt:
      "A page's headings jump from <h1> straight to <h4> because the agent wanted smaller text. What's the best fix?",
    options: [
      { id: "a", label: "Keep <h4>; heading levels are only visual" },
      { id: "b", label: "Use <h2> and set its size with CSS" },
      { id: "c", label: "Swap it for a bold <p> to keep the outline tidy" },
      { id: "d", label: "Wrap it in <section> so the level resets" },
    ],
    correctId: "b",
    explanation:
      "Heading levels describe document structure, which screen-reader users navigate by, while size belongs in CSS. Wrapping in <section> doesn't renumber headings, because browsers never implemented that outline algorithm and it was removed from the spec.",
  },
  {
    id: 123,
    type: "single",
    topic: "html",
    difficulty: "medium",
    prompt:
      "A search button contains only a magnifying-glass `<img>` and no text. What's the best `alt` for that image?",
    options: [
      { id: "a", label: "alt=\"\" (it's only an icon)" },
      { id: "b", label: "alt=\"Search\"" },
      { id: "c", label: "alt=\"Magnifying glass\"" },
      { id: "d", label: "alt=\"Click here to search\"" },
    ],
    correctId: "b",
    explanation:
      "When an image is the only content of a control, its alt becomes the control's name, so describe what it does: 'Search'. alt=\"\" would leave the button with no name at all, and 'Magnifying glass' describes the picture rather than the action.",
  },
  {
    id: 124,
    type: "single",
    topic: "html",
    difficulty: "medium",
    prompt: "What is the difference between `<div>` and `<section>`?",
    options: [
      { id: "a", label: "<section> is a <div> with default block margins" },
      { id: "b", label: "<section> groups themed content; <div> carries no meaning" },
      { id: "c", label: "<section> is always listed as a landmark by screen readers" },
      { id: "d", label: "<div> is deprecated in HTML5 in favor of <section>" },
    ],
    correctId: "b",
    explanation:
      "<section> groups thematically related content, normally with a heading, while <div> is a meaning-free wrapper for styling. A <section> only becomes a 'region' landmark when it has an accessible name (e.g. aria-labelledby), so it isn't automatically listed.",
  },
  {
    id: 125,
    type: "single",
    topic: "html",
    difficulty: "medium",
    prompt:
      "Clicking the text 'Email' doesn't focus the field. Why?\n\n```html\n<label for=\"email\">Email</label>\n<input name=\"email\" type=\"email\">\n```",
    options: [
      { id: "a", label: "for must match an id, and the input only has a name" },
      { id: "b", label: "The label must wrap the input; for= needs a <form>" },
      { id: "c", label: "Email inputs can't be labelled; use type=\"text\"" },
      { id: "d", label: "for needs a # prefix, written as for=\"#email\"" },
    ],
    correctId: "a",
    explanation:
      "`for` points at the control's `id`; `name` is only the key used when the form is submitted. Add `id=\"email\"` to the input; `for` takes a bare id, not a CSS-style `#email`.",
  },
  {
    id: 126,
    type: "multi",
    topic: "html",
    difficulty: "medium",
    prompt:
      "Screen readers let users jump between page regions called landmarks (for example, the page header or footer).\n\nPlaced directly inside `<body>`, which of these elements are landmarks? (select all)",
    options: [
      { id: "a", label: "<nav>" },
      { id: "b", label: "<main>" },
      { id: "c", label: "<aside>" },
      { id: "d", label: "<article>" },
      { id: "e", label: "<section> with no aria-label or aria-labelledby" },
      { id: "f", label: "<div>" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "<nav>, <main>, and a top-level <aside> map to the navigation, main, and complementary landmarks. <article> is a semantic role but not a landmark, and a <section> only becomes a region landmark once it has an accessible name.",
  },
  {
    id: 127,
    type: "multi",
    topic: "html",
    difficulty: "medium",
    prompt: "Which of these improve a checkout form on mobile? (select all)",
    options: [
      { id: "a", label: "type=\"email\" on the email field" },
      { id: "b", label: "autocomplete=\"postal-code\" on the ZIP field" },
      { id: "c", label: "inputmode=\"numeric\" on the card-number field" },
      { id: "d", label: "type=\"number\" on the card-number field" },
      { id: "e", label: "autocomplete=\"off\" on the address fields" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "The right type, inputmode, and autocomplete values bring up the right keyboard and let the browser autofill. type=\"number\" is for quantities (spinners, scroll-wheel changes, no spaces), and autocomplete=\"off\" blocks autofill that WCAG 1.3.5 expects you to support.",
  },
  {
    id: 128,
    type: "multi",
    topic: "html",
    difficulty: "medium",
    prompt: "Which of these link patterns are accessibility problems? (select all)",
    options: [
      { id: "a", label: "<a onclick=\"openPricing()\">Pricing</a> with no href" },
      { id: "b", label: "'Read more' links with no nearby text naming the article" },
      { id: "c", label: "<a href=\"/pricing\">See pricing</a>" },
      { id: "d", label: "<a href=\"/\"><img src=\"/logo.svg\" alt=\"\"></a>" },
      { id: "e", label: "<a href=\"/report.pdf\">Annual report (PDF, 2 MB)</a>" },
    ],
    correctIds: ["a", "b", "d"],
    explanation:
      "An <a> without href isn't focusable or exposed as a link, 'Read more' links with no surrounding context don't say where they go (WCAG 2.4.4), and a linked image with empty alt leaves the link with no name. Descriptive link text, including file type and size, is the good pattern.",
  },
  {
    id: 129,
    type: "boolean",
    topic: "html",
    difficulty: "easy",
    prompt: "Every page in a multi-page app can safely share the same `<title>`, such as 'Acme Dashboard'.",
    correct: false,
    explanation:
      "The title identifies the page in tabs, history, bookmarks, and what screen readers announce on load (WCAG 2.4.2), so each page needs its own, e.g. 'Invoices – Acme'. A shared title makes ten open tabs look identical.",
  },
  {
    id: 130,
    type: "boolean",
    topic: "html",
    difficulty: "medium",
    prompt: "Putting a `<div>` inside a `<p>` is valid HTML, so the browser keeps the div inside the paragraph.",
    correct: false,
    explanation:
      "A <p> can only contain phrasing content, so the parser closes the paragraph when it meets <div>, and the stray </p> creates an extra empty paragraph. In React or Next.js this mismatch shows up as a hydration error.",
  },
  {
    id: 131,
    type: "boolean",
    topic: "html",
    difficulty: "medium",
    prompt: "In an HTML file (not JSX), writing `<div />` creates an empty, already-closed div.",
    correct: false,
    explanation:
      "The trailing slash is ignored on non-void elements, so `<div />` opens a div that swallows the content after it until something closes it. Only void elements like <img>, <input>, and <br> have no closing tag; JSX is what allows `<div />`.",
  },
  {
    id: 132,
    type: "fill",
    topic: "html",
    difficulty: "easy",
    prompt:
      "Inside a `<form>`, clicking a 'Show password' `<button>` submits the form. What value should the button's `type` attribute have?",
    accept: ["button", "\"button\"", "type=\"button\"", "type='button'", "type=button"],
    placeholder: "type value",
    explanation:
      "A <button> inside a form defaults to type=\"submit\", so any button that isn't meant to submit needs type=\"button\". Calling preventDefault in a click handler works too, but is easy to forget.",
  },
  {
    id: 133,
    type: "fill",
    topic: "html",
    difficulty: "medium",
    prompt:
      "A chart image needs a visible caption that browsers and screen readers know belongs to it.\n\nWhich element wraps both the image and its caption? (element name only)",
    accept: ["figure", "<figure>"],
    placeholder: "element name",
    explanation:
      "`<figure>` groups self-contained content with an optional `<figcaption>` that becomes its caption. A plain `<p>` under the image looks the same but isn't associated with it.",
  },
  {
    id: 134,
    type: "fill",
    topic: "html",
    difficulty: "easy",
    prompt:
      "On phones, your responsive page shows zoomed out at desktop width, and your media queries never apply.\n\nWhich `<meta name=\"…\">` is missing?",
    accept: ["viewport"],
    placeholder: "meta name",
    explanation:
      "Without `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">`, mobile browsers lay the page out at about 980px and scale it down. Don't add `user-scalable=no` or `maximum-scale=1`, which block pinch-zoom.",
  },
  {
    id: 135,
    type: "order",
    topic: "html",
    difficulty: "easy",
    prompt: "Order these document skeleton pieces as they appear in the source of a page:",
    items: [
      { id: "doctype", label: "<!DOCTYPE html>" },
      { id: "html", label: "<html lang=\"en\">" },
      { id: "head", label: "<head>" },
      { id: "body", label: "<body>" },
      { id: "main", label: "<main>" },
    ],
    correctOrder: ["doctype", "html", "head", "body", "main"],
    explanation:
      "The doctype comes first so browsers use standards mode, then the <html> root, <head> for metadata, and <body> for content. <main> wraps the primary content inside <body>.",
  },
  {
    id: 136,
    type: "order",
    topic: "html",
    difficulty: "hard",
    prompt:
      "An `<input>` has all four of these sources for its accessible name (the name a screen reader announces). Only one is used.\n\nOrder them from highest priority to lowest.",
    items: [
      { id: "labelledby", label: "aria-labelledby" },
      { id: "arialabel", label: "aria-label" },
      { id: "label", label: "An associated <label>" },
      { id: "placeholder", label: "placeholder" },
    ],
    correctOrder: ["labelledby", "arialabel", "label", "placeholder"],
    explanation:
      "ARIA naming overrides native naming, and aria-labelledby beats aria-label; a placeholder is only used when nothing else exists. This is why an agent's aria-label can silently replace the visible label text, which breaks voice control when they differ (WCAG 2.5.3).",
  },
  {
    id: 137,
    type: "snippet",
    topic: "html",
    difficulty: "medium",
    prompt: "Which image markup prevents the content below from jumping when the image finishes loading?",
    snippets: [
      { id: "a", code: `<img src="/hero.jpg" alt="Team at the offsite" width="1200" height="600">` },
      { id: "b", code: `<img src="/hero.jpg" alt="Team at the offsite" loading="lazy">` },
      { id: "c", code: `<img src="/hero.jpg" alt="Team at the offsite" style="width: 100%">` },
    ],
    correctId: "a",
    explanation:
      "width and height attributes give the browser the aspect ratio up front, so it reserves the space even when CSS scales the image. Lazy loading changes when the image loads, not how much space it gets, so it still causes layout shift.",
  },
  {
    id: 138,
    type: "snippet",
    topic: "html",
    difficulty: "medium",
    prompt: "Which snippet is the most accessible control for an action (not navigation)?",
    snippets: [
      { id: "a", code: `<button type="button">Save</button>` },
      { id: "b", code: `<div onclick="save()">Save</div>` },
      { id: "c", code: `<a href="#" onclick="save()">Save</a>` },
    ],
    correctId: "a",
    explanation:
      "<button> is focusable, fires on Enter and Space, and is announced as a button with no extra code. The href=\"#\" link is announced as a link, only responds to Enter, and jumps to the top if the script fails; the div isn't focusable at all.",
  },
  {
    id: 139,
    type: "match",
    topic: "html",
    difficulty: "easy",
    prompt: "Match each UI need to the native element that handles it.",
    left: [
      { id: "a", label: "FAQ answer that expands and collapses without JS" },
      { id: "ul", label: "Confirmation modal that makes the rest of the page inert" },
      { id: "table", label: "Choose exactly one of three shipping speeds" },
      { id: "form", label: "Show how much of a file upload is done" },
    ],
    right: [
      { id: "r1", label: "<details> with <summary>" },
      { id: "r2", label: "<dialog> opened with showModal()" },
      { id: "r3", label: "<fieldset> with radio inputs" },
      { id: "r4", label: "<progress>" },
    ],
    pairs: { a: "r1", ul: "r2", table: "r3", form: "r4" },
    explanation:
      "Native elements come with keyboard support, focus handling, and screen-reader semantics that custom div widgets have to rebuild. Ask agents to reach for these before writing a custom component.",
  },
  {
    id: 140,
    type: "match",
    topic: "html",
    difficulty: "medium",
    prompt: "Match each ARIA attribute to its job.",
    left: [
      { id: "id", label: "aria-expanded" },
      { id: "class", label: "aria-describedby" },
      { id: "required", label: "aria-live" },
      { id: "placeholder", label: "aria-hidden=\"true\"" },
    ],
    right: [
      { id: "r1", label: "says whether an expandable section is open" },
      { id: "r2", label: "links a field to its hint or error text" },
      { id: "r3", label: "announces content that updates without a page load" },
      { id: "r4", label: "removes decorative content from the accessibility tree" },
    ],
    pairs: { id: "r1", class: "r2", required: "r3", placeholder: "r4" },
    explanation:
      "These attributes only change what assistive tech is told, never behavior, so aria-expanded must be kept in sync by your script. Never put aria-hidden on something focusable: keyboard users can still reach it, but screen readers announce nothing.",
  },
  {
    id: 141,
    type: "hotspot",
    topic: "html",
    difficulty: "medium",
    prompt: "Click the line with an image accessibility problem.",
    code: `<article>
  <h2>Meet the team</h2>
  <img src="/divider.svg" alt="">
  <p>Twelve engineers across three time zones.</p>
  <a href="/team"><img src="/team.jpg" alt=""></a>
</article>`,
    regions: [
      { id: "r1", label: "Line 2: heading", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: divider image", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: paragraph", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: linked team image", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r4",
    explanation:
      "The team photo is the link's only content, so empty alt leaves the link with no accessible name; it needs alt text that says where the link goes, e.g. 'Meet the team'. Empty alt on the decorative divider is correct, because it tells screen readers to skip it.",
  },
  {
    id: 142,
    type: "hotspot",
    topic: "html",
    difficulty: "medium",
    prompt: "This is the site's main navigation.\n\nWhich line should use a more meaningful element?",
    code: `<div id="nav">
  <a href="/">Home</a>
  <a href="/about">About</a>
</div>
<main>Content</main>`,
    regions: [
      { id: "r1", label: "Line 1: container", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: home link", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: about link", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 5: main", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r1",
    explanation:
      "A <div id=\"nav\"> means nothing to assistive tech, while <nav> creates a navigation landmark users can jump to. The links themselves are fine; it's only the wrapper that lacks meaning.",
  },
  {
    id: 143,
    type: "output",
    topic: "html",
    difficulty: "easy",
    prompt: "What accessible name does a screen reader announce for this button? (type the name only)",
    code: `<button aria-label="Close dialog">
  <svg aria-hidden="true">…</svg>
  X
</button>`,
    accept: ["Close dialog"],
    explanation:
      "aria-label overrides the button's text content, so the visible 'X' is not announced. This is the right fix for icon buttons, but when a button has real visible text, aria-label should contain that text.",
  },
  {
    id: 144,
    type: "output",
    topic: "html",
    difficulty: "medium",
    prompt:
      "Assume `.sr-only` is the standard utility that hides content visually but keeps it for screen readers.\n\nHow many list items does a screen reader count? (number only)",
    code: `<ul>
  <li>One</li>
  <li hidden>Two</li>
  <li style="visibility: hidden">Three</li>
  <li class="sr-only">Four</li>
</ul>`,
    accept: ["2", "two"],
    explanation:
      "The hidden attribute (display: none) and visibility: hidden both remove an item from the accessibility tree, while sr-only only hides it visually. So 'One' and 'Four' are announced; use sr-only for screen-reader text and hidden when content should disappear for everyone.",
  },
  {
    id: 145,
    type: "single",
    topic: "html",
    difficulty: "medium",
    prompt: "What does the `defer` attribute on an external `<script src>` do?",
    options: [
      { id: "a", label: "Fetches in parallel, runs after parsing, in document order" },
      { id: "b", label: "Fetches in parallel, runs as soon as it arrives, in any order" },
      { id: "c", label: "Waits to fetch until the page's load event has fired" },
      { id: "d", label: "Pauses parsing until it runs, like a plain script tag" },
    ],
    correctId: "a",
    explanation:
      "Deferred scripts download without blocking the parser and run in order just before DOMContentLoaded. Running as soon as it arrives in any order is what `async` does, which suits independent scripts like analytics.",
  },
];
