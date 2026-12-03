import type { QuizQuestion } from "../types.ts";

/** Web Security Basics: XSS, CSRF, CORS, CSP, cookie flags, clickjacking, open redirects and HTTPS. Generic invented scenarios. */
export const webSecurityQuestions: QuizQuestion[] = [
  {
    id: 563,
    type: "hotspot",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "A blog lets readers post comments. Readers type plain text into a textarea, and the server saves it exactly as typed.\n\nWhich line lets one reader run a script in other readers' browsers?",
    code: `export function CommentList({ comments }: { comments: Comment[] }) {
  return (
    <ul>
      {comments.map((c) => (
        <li key={c.id}>
          <strong>{c.authorName}</strong>
          <p dangerouslySetInnerHTML={{ __html: c.body }} />
          <time>{formatDate(c.createdAt)}</time>
        </li>
      ))}
    </ul>
  );
}`,
    regions: [
      { id: "r1", label: "Line 5: list item key", startLine: 5, endLine: 5 },
      { id: "r2", label: "Line 6: author name", startLine: 6, endLine: 6 },
      { id: "r3", label: "Line 7: comment body", startLine: 7, endLine: 7 },
      { id: "r4", label: "Line 8: formatted date", startLine: 8, endLine: 8 },
    ],
    correctRegionId: "r3",
    explanation:
      "`dangerouslySetInnerHTML` hands the raw string to the browser as HTML, so a comment like `<img src=x onerror=...>` runs its code for every reader. That is XSS (cross-site scripting: an attacker's script running in another user's browser). The author name on line 6 is safe because React escapes values written as `{...}`, so `<` shows up as text instead of starting a tag. The key and the date are not HTML at all. Render the body as `{c.body}`; plain text never needs `dangerouslySetInnerHTML`.",
    tags: { level: "junior", skill: "spot-the-flaw", domains: ["security", "frontend"] },
  },
  {
    id: 564,
    type: "single",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A team wants user bios to support bold text, lists and links. The bios come from a rich-text editor as HTML and are shown with `dangerouslySetInnerHTML`.\n\nWhat makes this safe to render?",
    options: [
      { id: "a", label: "Remove `<script>` tags with a regex before saving the bio" },
      { id: "b", label: "Clean it with an allowlist sanitizer like DOMPurify" },
      { id: "c", label: "Escape the HTML on save, then render it as HTML" },
      { id: "d", label: "Only allow bios from users with verified emails" },
    ],
    correctId: "b",
    explanation:
      "An allowlist sanitizer keeps only the tags and attributes you permit (say `b`, `ul`, `li`, `a` with `href`) and drops everything else, including event handlers and `javascript:` links. Removing `<script>` misses the many other ways to run code, such as `<img onerror=...>` or `<svg onload=...>`, and regexes are easy to trick with odd spacing or casing. Escaping on save turns the bold and links into visible `&lt;b&gt;` text, so the feature stops working. A verified email says nothing about whether the content is safe.",
    tags: { level: "mid", skill: "tradeoff", domains: ["security", "frontend"] },
  },
  {
    id: 565,
    type: "single",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A profile page, written in plain DOM code without a framework, links to each user's website. Users type the URL into their settings.\n\nWhich check before setting `href` stops a link that runs a script when clicked?\n\n```ts\nconst link = document.createElement(\"a\");\nlink.href = profile.website;\nlink.textContent = profile.website;\nprofileCard.append(link);\n```",
    options: [
      { id: "a", label: "Reject values that contain the text `javascript:`" },
      { id: "b", label: "HTML-escape `<`, `>` and quotes in the value" },
      { id: "c", label: "Parse with `new URL()` and allow only `http:` or `https:`" },
      { id: "d", label: "Keep using `textContent` rather than `innerHTML` for the label" },
    ],
    correctId: "c",
    explanation:
      "A URL like `javascript:stealCookies()` runs as code when clicked, and it needs no `<` or quotes, so escaping does nothing. Parsing with `new URL()` and checking `url.protocol` against an allowlist of `http:` and `https:` rejects it and any other odd scheme. A text check for `javascript:` is easy to slip past, for example with `JavaScript:` or leading spaces, which browsers still accept. `textContent` already keeps the label safe; the danger is in `href`, not in the visible text.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "frontend"] },
  },
  {
    id: 566,
    type: "single",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "A security review of a forum finds two XSS bugs (XSS: an attacker's script running in another user's browser).\n\n- Bug 1: a post containing a script is saved, and the script runs for every reader who opens the thread.\n- Bug 2: the search page prints `?q=` into the HTML unescaped, so a script runs only for someone who opens a crafted search link.\n\nWhich labels are right?",
    options: [
      { id: "a", label: "Bug 1 is reflected XSS, bug 2 is stored XSS" },
      { id: "b", label: "Both are stored XSS, since both end up in HTML" },
      { id: "c", label: "Both are reflected XSS, since both come back in a response" },
      { id: "d", label: "Bug 1 is stored XSS, bug 2 is reflected XSS" },
    ],
    correctId: "d",
    explanation:
      "Stored XSS is saved by the server (in a post, profile or comment) and served to everyone who views it, so one bad post hits many readers without any extra step. Reflected XSS is never saved: the server copies part of the request, like a query parameter, straight into its response, so the attacker has to get each victim to open a crafted link. Both labels describe where the script comes from, not just that it ends up in HTML. The fix is the same for both: escape output for the place it is shown.",
    tags: { level: "junior", skill: "concept", domains: ["security"] },
  },
  {
    id: 567,
    type: "multi",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "After an XSS bug, one teammate proposes stripping `<` and `>` from every request body at the API, so stored data is always clean. Another prefers escaping each value where it is rendered, in the way that fits that spot (HTML text, attribute, URL).\n\nWhich are good reasons to prefer escaping at output? (select all)",
    options: [
      { id: "a", label: "The safe escaping depends on where the value lands in the page" },
      { id: "b", label: "Escaping at output also stops SQL injection in the same values" },
      { id: "c", label: "Stripping characters corrupts real text like `x < 10`" },
      { id: "d", label: "Rows from imports or older code never passed the new filter" },
      { id: "e", label: "Escaping at output means the API no longer needs input validation" },
    ],
    correctIds: ["a", "c", "d"],
    explanation:
      "HTML text, an attribute and a URL each need different handling, and an input filter can't know where a value will be used; a `javascript:` URL has no `<` or `>` at all. Stripping characters also damages legitimate data such as math, code snippets or a company name with `<`. Data reaches the page by many paths (imports, old rows, other services), and output escaping covers all of them. SQL injection is a separate problem, solved with parameterized queries, and input validation is still needed for business rules like lengths and formats.",
    tags: { level: "senior", skill: "tradeoff", domains: ["security", "frontend"] },
  },
  {
    id: 568,
    type: "multi",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "An app's `POST /settings/email` changes the account email and trusts the session cookie alone. From an old setup, the cookie is set with `SameSite=None; Secure`. A hidden form on another site could post to this endpoint, and the browser would attach the cookie. This is CSRF (cross-site request forgery: another site makes the user's browser send a request with their cookies).\n\nWhich changes stop that cross-site request? (select all)",
    options: [
      { id: "a", label: "Add CORS headers that allow only the app's own origin" },
      { id: "b", label: "Require a CSRF token from the app's page on each POST" },
      { id: "c", label: "Serve the endpoint over HTTPS only" },
      { id: "d", label: "Reject requests whose `Origin` header isn't the app's own" },
      { id: "e", label: "Change the cookie to `SameSite=Lax`" },
    ],
    correctIds: ["b", "d", "e"],
    explanation:
      "A CSRF token is a secret value the app puts in its own forms; another site can't read it, so its forged POST fails the check. Browsers send an `Origin` header on cross-site POSTs, so the server can reject ones from other sites. `SameSite=Lax` stops the browser attaching the cookie to POSTs started by another site. CORS does not help: it controls whether another site can read a response, and a plain form POST is sent and acted on anyway. HTTPS protects the request in transit but does nothing about who started it, and `Secure` is already set (browsers require it whenever `SameSite=None` is used).",
    tags: { level: "mid", skill: "concept", domains: ["security", "authn-authz"] },
  },
  {
    id: 569,
    type: "boolean",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "An app sets its session cookie with `SameSite=Lax`. Deleting an account is done with `GET /account/delete?confirm=1`.\n\nA link to that URL on another website can't delete a signed-in user's account.",
    correct: false,
    explanation:
      "`SameSite=Lax` still sends the cookie when the user follows a link to your site (a top-level GET navigation), because that is what keeps people signed in when they arrive from a search result or an email. So one click on that link deletes the account. Lax only blocks the cookie on cross-site POSTs and on background requests such as images and `fetch`. GET must never change state: move the delete to a POST (or DELETE) protected by a CSRF token. Some browsers treat a cookie with no `SameSite` as Lax and others don't, so always set it explicitly.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "authn-authz"] },
  },
  {
    id: 570,
    type: "match",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A team reviews the cookie attributes and response headers on its app before launch.\n\nMatch each setting to what it does.",
    left: [
      { id: "httponly", label: "`HttpOnly` on the session cookie" },
      { id: "secure", label: "`Secure` on the session cookie" },
      { id: "nodomain", label: "No `Domain` attribute on the session cookie" },
      { id: "csp", label: "`Content-Security-Policy: script-src 'self'`" },
      { id: "frame", label: "`Content-Security-Policy: frame-ancestors 'none'`" },
      { id: "hsts", label: "`Strict-Transport-Security: max-age=31536000`" },
    ],
    right: [
      { id: "js", label: "Page scripts can't read the cookie" },
      { id: "https", label: "Cookie is only sent over HTTPS" },
      { id: "host", label: "Cookie goes only to the exact host that set it" },
      { id: "scripts", label: "Scripts may load only from the app's own origin" },
      { id: "iframe", label: "Other sites can't show the page in an iframe" },
      { id: "upgrade", label: "Browser uses HTTPS for this host even for `http://` links" },
    ],
    pairs: {
      httponly: "js",
      secure: "https",
      nodomain: "host",
      csp: "scripts",
      frame: "iframe",
      hsts: "upgrade",
    },
    explanation:
      "`HttpOnly` hides the cookie from `document.cookie`, so an injected script can't copy it. `Secure` keeps it off plain HTTP, and leaving out `Domain` makes it host-only, so `app.example.com` doesn't share it with every subdomain. `script-src 'self'` stops the browser loading scripts from other origins (and blocks inline scripts). `frame-ancestors 'none'` (the modern form of `X-Frame-Options: DENY`) prevents clickjacking, where another site shows your page in a hidden iframe and tricks users into clicking. HSTS makes the browser switch to HTTPS for this host on later visits, which stops downgrades; serving every asset over HTTPS too avoids mixed content, which browsers block or warn about.",
    tags: { level: "mid", skill: "concept", domains: ["security", "config-env"] },
  },
  {
    id: 571,
    type: "single",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "A single-page app keeps its session token in `localStorage` and sends it in an `Authorization` header. A teammate suggests moving it to an `HttpOnly` cookie.\n\nWhat main risk does the move reduce?",
    options: [
      { id: "a", label: "`localStorage` is sent with every request, wasting bandwidth" },
      { id: "b", label: "`localStorage` is wiped whenever the tab is closed" },
      { id: "c", label: "Scripts on other websites can read this site's `localStorage`" },
      { id: "d", label: "Any XSS bug on the site can read the token and send it off" },
    ],
    correctId: "d",
    explanation:
      "Any script running on your origin, including one injected through XSS, can read `localStorage` and send the token to an attacker, who can then use it from anywhere until it expires. An `HttpOnly` cookie can't be read by scripts, so injected code can only act while the victim's page is open. `localStorage` is never sent automatically (cookies are), it survives closing the tab (`sessionStorage` is the one that doesn't), and other origins can't read it. The trade-off: cookies are sent automatically, so pair the cookie with `SameSite` and CSRF protection.",
    tags: { level: "junior", skill: "tradeoff", domains: ["security", "authn-authz", "frontend"] },
  },
  {
    id: 572,
    type: "hotspot",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A shop's API serves account data to its own frontend on another origin. The session cookie is `SameSite=None; Secure`, so browsers send it on cross-site requests. A developer added this middleware to fix CORS errors.\n\nWhich lines let any website read a signed-in user's account data?",
    code: `app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  next();
});

app.get("/api/account", requireSession, async (req, res) => {
  res.json(await getAccount(req.session.userId));
});`,
    regions: [
      { id: "r1", label: "Line 2: read the Origin header", startLine: 2, endLine: 2 },
      { id: "r2", label: "Lines 4-5: echo Origin, allow credentials", startLine: 4, endLine: 5 },
      { id: "r3", label: "Line 10: `requireSession` on the route", startLine: 10, endLine: 10 },
      { id: "r4", label: "Line 11: return the account", startLine: 11, endLine: 11 },
    ],
    correctRegionId: "r2",
    explanation:
      "CORS (cross-origin resource sharing) headers tell the browser which other origins may read a response. Echoing whatever `Origin` arrives, together with `Allow-Credentials: true`, tells the browser that every website may call this API with the user's cookie and read the result, so any page the user visits can fetch their account. Compare the origin against an exact allowlist of your own frontends instead. `requireSession` is doing its job; CORS is not access control on the server, and tools like curl ignore it entirely, so the server must still check the session as it does here.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["security", "config-env"] },
  },
  {
    id: 573,
    type: "single",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A team sends `Content-Security-Policy: script-src 'self' 'unsafe-inline'` because the app has a few inline `<script>` tags. CSP (Content Security Policy) tells the browser which scripts it may run.\n\nWhat is a better way to allow those inline scripts?",
    options: [
      { id: "a", label: "One fixed nonce value set at build time" },
      { id: "b", label: "Keep `'unsafe-inline'` and list fewer domains in `script-src`" },
      { id: "c", label: "Move the policy from the header into a `<meta>` tag" },
      { id: "d", label: "A new random nonce per response, on each trusted `<script>`" },
    ],
    correctId: "d",
    explanation:
      "`'unsafe-inline'` lets every inline script run, including one an attacker injects, so the policy no longer stops most XSS. A nonce is a random value sent in the header (`script-src 'self' 'nonce-…'`) and on each script you wrote; the browser runs only inline scripts that carry it, and an attacker can't guess a fresh one. Once a nonce is in `script-src`, browsers ignore `'unsafe-inline'`, so injected inline scripts are blocked even if it is still listed (some teams keep it only as a fallback for very old browsers). A fixed nonce is visible in your page source, so an attacker can copy it into their injected tag. Trimming domains or moving the policy to a `<meta>` tag leaves `'unsafe-inline'` in place. Moving the inline code into `.js` files is another good fix.",
    tags: { level: "mid", skill: "tradeoff", domains: ["security", "frontend"] },
  },
  {
    id: 574,
    type: "hotspot",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "After login, this Express handler sends users back to the page they came from. The login form carries that page through as `?next=`, posting to `/login?next=...`. A phishing email links to the real login page with `?next=` set to a lookalike site.\n\nWhich region needs fixing?",
    code: `app.post("/login", async (req, res) => {
  const user = await verifyPassword(req.body.email, req.body.password);
  if (!user) {
    return res.status(401).render("login", { error: "Wrong email or password" });
  }

  req.session.regenerate(() => {
    req.session.userId = user.id;
    const next = req.query.next;
    res.redirect(typeof next === "string" ? next : "/");
  });
});`,
    regions: [
      { id: "r1", label: "Line 2: check the password", startLine: 2, endLine: 2 },
      { id: "r2", label: "Lines 3-5: generic error on failure", startLine: 3, endLine: 5 },
      { id: "r3", label: "Line 7: new session after login", startLine: 7, endLine: 7 },
      { id: "r4", label: "Lines 9-10: redirect to `next`", startLine: 9, endLine: 10 },
    ],
    correctRegionId: "r4",
    explanation:
      "Redirecting to any `next` value is an open redirect: users sign in on your real domain and are then sent to the attacker's lookalike, which can ask for the password again. Accept only paths on your own site, for example by parsing with `new URL(next, appOrigin)` and checking its `origin` equals `appOrigin`, and fall back to `/` otherwise. A check like \"starts with `/`\" alone is not enough, because `//evil.example` is a link to another site. The generic error and the new session on login are good practice, not flaws.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "authn-authz"] },
  },
];
