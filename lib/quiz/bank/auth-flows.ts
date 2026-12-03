import type { QuizQuestion } from "../types.ts";

// Set: "Sign-in & Auth Flows" (ids 575–586).
export const authFlowsQuestions: QuizQuestion[] = [
  {
    id: 575,
    type: "single",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "A user with the \"viewer\" role opens a project's settings page. The server has already confirmed their session cookie is valid and knows which user they are. Now it must decide whether viewers may change settings.\n\nWhat is this second check called?",
    options: [
      { id: "a", label: "Authentication" },
      { id: "b", label: "Session validation" },
      { id: "c", label: "Authorization" },
      { id: "d", label: "Input validation" },
    ],
    correctId: "c",
    explanation:
      "Authentication answers \"who are you?\" and authorization answers \"what may you do?\". The valid session already settled authentication and session validation, so deciding whether a viewer may edit settings is authorization. Input validation checks the shape of submitted data, not the user's permissions. A failed authentication usually returns 401, a failed authorization 403.",
    tags: { level: "junior", skill: "concept", domains: ["authn-authz", "security"] },
  },
  {
    id: 576,
    type: "single",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "A team is building sign-up for a new app and must decide how to store user passwords in PostgreSQL. They assume the database might leak one day.\n\nWhich approach should they use?",
    options: [
      { id: "a", label: "SHA-256 of the password with a per-user salt" },
      { id: "b", label: "AES encryption with the key in an env variable" },
      { id: "c", label: "SHA-256 of the password, no salt" },
      { id: "d", label: "argon2id or bcrypt, which salt and are slow by design" },
    ],
    correctId: "d",
    explanation:
      "argon2id and bcrypt are built for passwords: they add a random salt (so equal passwords get different hashes) and are deliberately slow, so guessing from a leaked table costs an attacker far more. SHA-256 is designed to be fast; even with a salt, GPUs can test billions of guesses per second. Unsalted SHA-256 is worse still, since identical passwords share a hash. Encryption is reversible: anyone who gets the key alongside the database reads every password.",
    tags: { level: "junior", skill: "convention", domains: ["security", "data"] },
  },
  {
    id: 577,
    type: "hotspot",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "An attacker is building a list of which email addresses have accounts on a site, using only its sign-in form.\n\nClick the line that tells them.",
    code: `export async function POST(req: Request) {
  const { email, password } = await req.json();
  const user = await db.user.findUnique({ where: { email } });
  if (!user) return Response.json({ error: "No account with that email" }, { status: 401 });
  const ok = await argon2.verify(user.passwordHash, password);
  if (!ok) return Response.json({ error: "Wrong password" }, { status: 401 });
  await createSession(user.id);
  return Response.json({ ok: true });
}`,
    regions: [
      { id: "r1", label: "Line 3: look up the user by email", startLine: 3, endLine: 3 },
      { id: "r2", label: "Line 4: reply when no user is found", startLine: 4, endLine: 4 },
      { id: "r3", label: "Line 5: verify the password hash", startLine: 5, endLine: 5 },
      { id: "r4", label: "Line 7: create the session", startLine: 7, endLine: 7 },
    ],
    correctRegionId: "r2",
    explanation:
      "Line 4 answers \"No account with that email\" while a known email gets \"Wrong password\", so the form confirms which addresses are registered. This is called account enumeration, and it gives attackers a clean target list for password guessing and phishing. Return one message such as \"Invalid email or password\" for both cases. Looking up the user and verifying with argon2 are correct; a careful fix also verifies against a dummy hash when no user exists, so response times don't differ either.",
    tags: { level: "junior", skill: "spot-the-flaw", domains: ["security", "authn-authz"] },
  },
  {
    id: 578,
    type: "hotspot",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A password-reset link from an email sent six months ago still works, and it works more than once.\n\nClick the code where the token check falls short.",
    hint: "What else should a reset record say before you trust it?",
    code: `export async function POST(req: Request) {
  const { token, newPassword } = await req.json();
  const reset = await db.passwordReset.findUnique({ where: { token } });
  if (!reset) return new Response("Invalid or expired link", { status: 400 });
  const hash = await argon2.hash(newPassword);
  await db.user.update({ where: { id: reset.userId }, data: { passwordHash: hash } });
  await db.session.deleteMany({ where: { userId: reset.userId } });
  return new Response(null, { status: 204 });
}`,
    regions: [
      { id: "r1", label: "Lines 3–4: find the reset record, reject if missing", startLine: 3, endLine: 4 },
      { id: "r2", label: "Line 5: hash the new password", startLine: 5, endLine: 5 },
      { id: "r3", label: "Line 6: save the new password hash", startLine: 6, endLine: 6 },
      { id: "r4", label: "Line 7: delete the user's sessions", startLine: 7, endLine: 7 },
    ],
    correctRegionId: "r1",
    explanation:
      "Lines 3–4 only check that the token exists. It must also reject tokens past a short expiry (minutes to an hour) and tokens already used, and the handler must then mark the token used or delete it. Line 7 is correct and important: ending existing sessions after a reset signs out anyone who had taken over the account. Good reset flows also use a long random token and answer \"if that email exists, we sent a link\" so the request form doesn't reveal which accounts exist.",
    tags: { level: "mid", skill: "spot-the-flaw", domains: ["security", "authn-authz"] },
  },
  {
    id: 579,
    type: "hotspot",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "In session fixation, an attacker gets a session id of their choosing into a victim's browser before the victim signs in, then reuses that id once they have.\n\nClick the line that makes this login route vulnerable.",
    hint: "Which session id does the user have after signing in?",
    code: `app.post("/login", async (req, res) => {
  const user = await verifyPassword(req.body.email, req.body.password);
  if (!user) return res.status(401).send("Invalid email or password");
  const sid = req.cookies.sid ?? crypto.randomUUID();
  await sessions.set(sid, { userId: user.id });
  res.cookie("sid", sid, { httpOnly: true, secure: true, sameSite: "lax" });
  res.redirect("/dashboard");
});`,
    regions: [
      { id: "r1", label: "Line 2: check the password", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 4: pick the session id", startLine: 4, endLine: 4 },
      { id: "r3", label: "Line 5: store the session", startLine: 5, endLine: 5 },
      { id: "r4", label: "Line 6: set the cookie flags", startLine: 6, endLine: 6 },
    ],
    correctRegionId: "r2",
    explanation:
      "Line 4 keeps whatever `sid` the browser already had, so an id the attacker planted before login becomes a signed-in session they also hold. Always create a fresh random id at login (and delete the old session); many libraries call this regenerating the session. The cookie flags on line 6 are good but don't help, because the attacker already knows the id rather than needing to steal it. Line 2's password check is fine.",
    tags: { level: "senior", skill: "spot-the-flaw", domains: ["security", "authn-authz"] },
  },
  {
    id: 580,
    type: "single",
    topic: "engineering",
    difficulty: "easy",
    prompt:
      "A team's API issues signed JWTs (JSON Web Tokens: a small JSON payload plus a signature) to its web app. They are deciding which fields go in the payload.\n\nWhich of these must never go in it?",
    options: [
      { id: "a", label: "`sub`: the user's id" },
      { id: "b", label: "The API key the backend uses for its email service" },
      { id: "c", label: "`exp`: when the token stops being valid" },
      { id: "d", label: "`role`: the user's role, such as `editor`" },
    ],
    correctId: "b",
    explanation:
      "A normal JWT is signed, not encrypted: the payload is just base64url-encoded JSON, so anyone holding the token can read it. A secret such as an API key would leak to every user. `sub`, `exp` and `role` are fine because the signature stops anyone changing them, provided the server verifies the signature with an allowed algorithm and rejects expired tokens. A role in the token does stay stale until `exp`, which is one reason to keep access tokens short-lived.",
    tags: { level: "mid", skill: "concept", domains: ["security", "authn-authz"] },
  },
  {
    id: 581,
    type: "single",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A web app adds a \"Sign in with\" button for an outside identity provider. After the redirect, the app gets tokens back and needs to know which person just signed in.\n\nWhich OpenID Connect token is meant for that?",
    options: [
      { id: "a", label: "The access token" },
      { id: "b", label: "The ID token" },
      { id: "c", label: "The refresh token" },
      { id: "d", label: "The authorization code" },
    ],
    correctId: "b",
    explanation:
      "OAuth 2.0 is about permission: an access token lets an app call an API on the user's behalf, and it is meant for that API, not as proof of who signed in. OpenID Connect adds sign-in on top: the ID token is a signed JWT, addressed to your app, that says which user authenticated and when. A refresh token only gets new access tokens, and the authorization code is a one-time value you exchange for the tokens.",
    tags: { level: "mid", skill: "concept", domains: ["authn-authz", "security"] },
  },
  {
    id: 582,
    type: "order",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A single-page app signs users in with the OAuth authorization code flow plus PKCE (Proof Key for Code Exchange: a one-time secret that proves the same app started and finished the flow).\n\nPut these steps in order, first to last.",
    items: [
      { id: "verify", label: "App checks the returned `state` matches the one it saved" },
      { id: "redirect", label: "App sends the browser to the provider with the challenge and `state`" },
      { id: "tokens", label: "Provider hashes the verifier, compares it to the challenge, returns tokens" },
      { id: "create", label: "App makes a random code verifier, its hash (the challenge) and a `state`" },
      { id: "exchange", label: "App posts the code and the original verifier to the token endpoint" },
      { id: "callback", label: "User signs in; provider redirects back with a code and the `state`" },
    ],
    correctOrder: ["create", "redirect", "callback", "verify", "exchange", "tokens"],
    explanation:
      "The app first creates the verifier, challenge and `state`, then sends only the challenge to the provider. After sign-in, the callback carries a code and the `state`; checking `state` before anything else rejects a callback the app didn't start (CSRF on the callback). Only then does the app exchange the code, proving it is the same app by sending the verifier, which the provider hashes and compares to the challenge before returning tokens. A stolen code is useless without the verifier.",
    tags: { level: "mid", skill: "concept", domains: ["authn-authz", "security", "frontend"] },
  },
  {
    id: 583,
    type: "boolean",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A team is adding OAuth sign-in to a React single-page app. A teammate says: \"Use the implicit flow, which puts the access token straight in the redirect URL. PKCE is only for mobile apps.\"\n\nIs the teammate right?",
    correct: false,
    explanation:
      "Current OAuth security guidance says not to use the implicit flow (the OAuth 2.0 Security Best Current Practice advises against it, and OAuth 2.1 removes it) and to use the authorization code flow with PKCE instead, browser apps included. Returning the token in the URL exposes it to browser history, logs and injected scripts, and nothing proves the token reached the app that asked for it. PKCE was first designed for mobile apps, but it fixes the same problem for any client that cannot keep a secret.",
    tags: { level: "mid", skill: "convention", domains: ["authn-authz", "security", "frontend"] },
  },
  {
    id: 584,
    type: "multi",
    topic: "engineering",
    difficulty: "hard",
    prompt:
      "A web app uses 10-minute access tokens and 30-day refresh tokens (long-lived tokens whose only job is to get new access tokens).\n\nWhich practices are sound? (select all)",
    hint: "Think about what should happen if a refresh token is stolen and both the thief and the user try to use it.",
    options: [
      { id: "a", label: "Store the refresh token in `localStorage` so every tab can use it" },
      { id: "b", label: "Issue a new refresh token on each use and invalidate the old one" },
      { id: "c", label: "Send the refresh token on every API request too" },
      { id: "d", label: "If an already-used refresh token is presented again, revoke every refresh token issued from that sign-in" },
      { id: "e", label: "Keep the refresh token in an `HttpOnly`, `Secure` cookie limited to the refresh endpoint's path" },
    ],
    correctIds: ["b", "d", "e"],
    explanation:
      "Rotation (a new refresh token each time) means a stolen one stops working after the next refresh. Reuse detection builds on it: if an already-used token shows up, either the user or a thief holds a copy, so revoking the whole chain signs both out and forces a fresh login. An `HttpOnly` cookie keeps the token out of reach of page scripts, while `localStorage` lets any injected script read it. The refresh token should only go to the token endpoint; sending it with every API call spreads it to far more places it could leak. Scope that cookie's `Path` to the refresh endpoint so the browser doesn't attach it to every API call.",
    tags: { level: "senior", skill: "tradeoff", domains: ["authn-authz", "security"] },
  },
  {
    id: 585,
    type: "multi",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A user thinks someone else got into their account, so they change their password. The app uses server-side sessions on the web, refresh tokens for its mobile app, and 10-minute access tokens.\n\nWhat should the password change invalidate? (select all)",
    options: [
      { id: "a", label: "The user's other server-side sessions" },
      { id: "b", label: "The signing key for everyone's access tokens" },
      { id: "c", label: "All of the user's refresh tokens" },
      { id: "d", label: "Nothing more: the new password locks the intruder out" },
      { id: "e", label: "Any unused password-reset links for this user" },
    ],
    correctIds: ["a", "c", "e"],
    explanation:
      "Changing the password does nothing to sessions and tokens the intruder already holds, so the user's other sessions and refresh tokens must be revoked. Pending reset links must go too, or an intruder who can read the user's email could set the password again. Short access tokens then die within 10 minutes, which most apps accept rather than checking a deny-list on every request. Rotating the signing key would sign out every user, not just this one. Keeping the current session (or re-issuing one) for the user making the change is a common convenience.",
    tags: { level: "mid", skill: "design", domains: ["authn-authz", "security"] },
  },
  {
    id: 586,
    type: "match",
    topic: "engineering",
    difficulty: "medium",
    prompt:
      "A sign-in page faces four different attacks.\n\nMatch each attack to the defence that best stops it.",
    left: [
      { id: "l1", label: "Thousands of passwords tried against one account, spread across many IPs" },
      { id: "l2", label: "One common password tried across thousands of accounts from one IP" },
      { id: "l3", label: "Attacker already has the right password from another site's breach (this site still uses passwords)" },
      { id: "l4", label: "A lookalike site passes the password and one-time code to the real one" },
    ],
    right: [
      { id: "r1", label: "Rate-limit failed sign-ins per IP address" },
      { id: "r2", label: "Passkeys, which only sign in to the real site's domain" },
      { id: "r3", label: "Slow down or lock that account after repeated failures" },
      { id: "r4", label: "Require a second factor (MFA) at sign-in" },
    ],
    pairs: { l1: "r3", l2: "r1", l3: "r4", l4: "r2" },
    explanation:
      "Many guesses at one account are caught by a per-account limit, while a spread-out attack from one IP touches each account once and needs a per-IP limit. A correct stolen password passes any rate limit, so only a second factor the attacker lacks stops it. A real-time phishing site can relay a one-time code too, so ordinary MFA codes fail there. Passkeys (WebAuthn) are phishing-resistant because the browser only uses a passkey on the domain it was created for. Passkeys would also beat a reused password, but they are the only option here that stops a relay site, so the second factor goes to the breached password.",
    tags: { level: "mid", skill: "concept", domains: ["security", "authn-authz"] },
  },
];
