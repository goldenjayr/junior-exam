# Engineering knowledge we should add — 2026-12-03

Source: a read-only survey of a large production monorepo by four independent readers covering platform/ops, web/auth/access, backend/data/AI, and
quality/process. Their claims were spot-checked against the source.

> **Confidentiality.** This repo is public; the surveyed codebase is private. Everything here is
> written as a *generic pattern* with invented scenarios. No file paths, incident details, vendor
> or product names, or ticket ids are recorded. Evidence for each item exists in the readers'
> notes and can be turned into a private appendix on request. The same rule applies to any
> question or lesson we write from this list.

## 1. Where the platform is thin today

Strong already: rendering strategies, AI basics, system-design fundamentals, UI/UX, language and
framework quizzes. Thin or missing, and exactly where agent-written code goes wrong:

| Gap | Today | Why it matters for agent-written code |
| --- | --- | --- |
| Security and access control | one lesson (prompt injection) | Agents routinely guard the page and forget the handler, trust ids from the request, skip signature checks |
| Testing strategy | "definition of done" only | Agents write mock-heavy tests that pass and prove nothing |
| CI, release and rollback | 16 devops questions | Agents change pipelines, migrations and config with no sense of blast radius |
| Operations and incidents | observability lesson | Nobody notices a pipeline that silently stopped |
| Data integrity and money | consistency lesson | Check-then-update races, double charges, double grants |
| LLM reliability beyond basics | 8 lessons | Retry classification, deadlines, evals that lie, unmetered spend |
| Process for directing agents | 8 lessons | Contracts, independent verification, hooks over prompts |

## 2. Proposed new content

Levels are who should know it (junior / mid / senior / lead), independent of question difficulty.

### New track: Security & access (≈11 lessons)
1. Authorize in the handler, not the layout — *mid*
2. Tenant scope comes from the session, never the request — *mid*
3. IDOR: check ownership, not just membership; compare with sibling routes — *mid*
4. Privilege escalation: grant only a subset of what you hold — *senior*
5. Webhooks: verify the raw-body signature, then dedupe, then act — *senior*
6. Short-lived tokens plus an opaque session; why you can't un-sign a JWT — *senior*
7. Never put a token in a URL: one-time tickets for sockets and streams — *senior*
8. Open-redirect-safe callbacks (tabs, backslashes and dot segments) — *mid*
9. Brute force: per-account lockout plus per-IP limits; fail open vs fail closed per route — *senior*
10. Claims are a cache: suspension, revocation and stale tokens — *senior*
11. Supply chain: pinned actions, fail-closed scanners, install scripts, security-only updates, reading an incident — *senior/lead*

### New track: Testing & quality (≈9 lessons)
1. Pick the test kind by what it touches (logic / component / integration / e2e) — *mid*
2. Don't mock your database or your own modules — *senior*
3. Thin handlers: the rule in a pure function, the wiring in an integration test — *mid*
4. Test what hurts first: who may do it, money, writes — *senior*
5. Fast isolated integration tests (database per worker, factories, no truncation) — *senior*
6. A test must fail for the bug (mutate the code and watch it go red) — *mid*
7. Flaky tests are failing tests — *senior*
8. Coverage on changed lines, and what coverage cannot tell you — *senior*
9. Lint rules as guardrails: ratchet, tune to the real bug, never adopt a mangling autofix — *lead*

### New track: Release & operations (≈10 lessons)
1. CI tiers: cheap on push, heavy at merge (and why a skipped job counts as green) — *lead*
2. Affected-only CI that fails safe (unknown paths run everything) — *lead*
3. Measure before you size or optimise CI — *senior*
4. Backward-compatible migrations: expand/contract, `CONCURRENTLY`, the invalid-index trap — *senior*
5. The rollout ladder: smoke test → approval → blue/green → canary → auto-rollback — *lead*
6. Build once, inject config at runtime (and why public env vars freeze at build) — *senior*
7. Feature flags: ship dark, kill switch, enforce on the server, defaults per environment — *senior*
8. SLOs, error budgets and burn-rate alerting — *senior*
9. Health checks that tell the truth; alert on *absence*, not just errors — *senior*
10. Runbooks and blameless postmortems — *mid/senior*

### Additions to existing tracks
- **System design (+8):** retry classification and dead-letter queues · every async pipeline needs a
  reaper · atomic conditional update for money · multi-tenant data modelling (attributes on the
  membership, invariants in the database, no-FK audit ledgers) · leases, locks and presence ·
  precompute with a live fallback · backpressure from measured limits · mark-and-sweep for safe expiry
- **AI (+8):** provider error taxonomy (retry only the retryable) · deadline budgets, hedged calls and
  repair loops · prompt versioning tied to cost and evals · evals and the lenient-judge problem ·
  "the model speaks, code decides" guardrails · cost attribution with versioned prices · unmetered
  spend is a security bug · verify generated content by running it
- **Agentic (+6):** contract files as durable memory · independent verifier with a rubric · hooks
  beat prompts for hard limits · one concern per file and "comment the why" (tokens cost money) ·
  tickets and review text are untrusted input · cross-language contract drift

≈52 lessons. At ~4 questions each that is ≈200 new quiz questions, in the same scenario style as the
reviewed bank.

### Best "spot the flaw" review material (what agents get wrong)
These make the strongest judgment questions because each is a mistake an agent actually makes:
guarding the layout but not the handler · reading a tenant id from the body · authenticating a
route that spends money but never charging · accepting any role id on an invite · adding a path to
a protected list but not the matcher · webhook parsed before the signature is verified · business
write before the idempotency insert · `startsWith("/")` as redirect validation · a JWT in a query
string · a counter for presence · `DEL` instead of compare-and-delete on a lock · fail-open limiter
on an unauthenticated email route · mocking the whole database · tests that pass when the code is
mutated · a guard test that copies the pattern instead of reading the real command.

### New system-design challenges (need ~10 new catalog components)
| Challenge | Core ideas | Level |
| --- | --- | --- |
| Webhook receiver | signature, raw body, replay window, dedupe, unknown events | medium |
| Authenticate a WebSocket / stream | one-time ticket, atomic consume, per-event authz | medium |
| Session refresh across tabs and pods | lock with TTL, compare-and-delete, key by session | hard |
| Invite and role assignment without escalation | subset rule, tenant-scoped lookup, fail closed | medium |
| Credits / billing ledger | conditional update, idempotency key, webhook-first insert, refund once | hard |
| Ingestion pipeline with safe expiry | partition key, run protocol, mark-and-sweep, DLQ | hard |
| Instant start via precompute | versioned cache key, `SKIP LOCKED` claim, validate at claim, live fallback | hard |
| LLM cost chargeback | versioned price table, fire-and-forget dual write, idempotent events | hard |
| Realtime AI interviewer | latency budget, timeout-bounded judge, deterministic safety net | hard |
| Versioned content with staged rollout | copy-on-assign, canonical hash, optimistic concurrency | medium |

New components the builder would need: lock/lease store, idempotency store, DLQ, webhook endpoint,
feature-flag service, secrets manager, ledger database, scheduler/reaper, WebSocket gateway,
price table.

### New exam tasks
1. Split a fat route handler into a rule plus wiring and choose a test kind for each behaviour
2. Audit three routes for missing authorization, billing and signature checks
3. Triage "security gate red, but the build deployed anyway"
4. Write an Always / Ask / Never policy and hooks for an agent with repo access
5. Design a CI pipeline from a table of failure history
6. Write the first ten minutes of a runbook

## 3. Tags

**Why:** categorise quizzes, lessons, challenges and exam tasks; filter in the builders; and produce
a per-domain scorecard in examiner emails — the real payoff, because "scored 70%" says little and
"strong on testing, weak on security" says a lot.

| Dimension | Values | Cardinality |
| --- | --- | --- |
| `level` | junior · mid · senior · lead (who should know it; not the same as `difficulty`) | one |
| `skill` | concept · tradeoff · spot-the-flaw · incident · design · convention · measurement · build | one |
| `domain` | languages · frontend · ui-ux · data · architecture · queues-async · realtime · security · authn-authz · multi-tenancy · testing · ci-cd · release-engineering · observability · incident-response · config-env · feature-flags · monorepo · ai-systems · agentic-workflow | many |
| `audience` | general · team (house rules, onboarding) | one |
| `keywords` | free text, e.g. `idor`, `pkce` — search only | many |

The existing `topic` stays as the stack dimension; `difficulty` stays as is.

**Zero-effort coverage:** every existing question gets defaults (domain from topic, level from
difficulty, audience general) and explicit tags override. The integrity test rejects unknown tag
values.

**Spoiler rule:** a tag can give an answer away (a question tagged `idempotency-key`). Tags are
hidden while a question is open in assessment mode and shown after answering; practice mode follows
the user's setting.

## 4. Settings and configuration

Three scopes, because who may change a setting differs.

### Your preferences (a `/settings` page, kept in the browser)
- Show tags: never · after answering (default) · always
- Which tag groups to show (level / domain / skill)
- My level — used to order Learn lessons and suggest the next one
- Show diagrams, auto-expand explanations, reduced motion, text size

### Per-link options (set by the examiner in the builders; carried in the link)
Existing: mode, timer, shuffle, cheat, examiner. New:
- **Blueprint** — "5 junior, 8 mid, 2 senior; 30% security, 20% testing" instead of hand-picking ids
- **Filter by tags** (domain, level, skill) in the builders
- **Seed** — same seed, same shuffle: reproducible exams, fair comparisons, answerable disputes
- **Pass mark**, **partial credit** for multi-select, **per-domain minimums** ("must reach 60% in security")
- **Forward-only**, **per-question time cap**, **time multiplier** (accessibility accommodation)
- **Candidate sees score** on/off, **include tag scorecard** in the examiner email
- **Clear answers on submit** (shared-machine safety)
- **Link expiry** (soft until accounts exist)
- **Tags visible** to the candidate: off by default for assessments

Honest limit: link options live in the URL, so a determined candidate can edit them. Same
limitation as today's cheat and timer settings; the real fix is signed links and server-side
state (already the top item in the assessment).

### Site configuration (environment, typed, safe defaults, documented in `.env.example`)
- **Allow cheat mode** — a production kill switch (today anyone can add `?cheat=1` in practice mode)
- **Examiner list** — currently hard-coded in the admin page
- Submit rate limit, maximum body size, result recipients
- **Question-bank version stamp** in every result, so a disputed score can be re-checked against the
  exact questions
- **Default audience** — a public deployment hides `team` content from candidates
- Feature toggles for the AI-review button and experimental diagrams

Patterns worth copying: invalid values are logged and ignored (never crash a request), defaults are
the safe value, new variables ship off, and config is read at runtime, not baked at build.

## 5. Suggested build order

1. **Foundation:** tag types, vocabulary, derivation and tests; tags shown per your setting; `/settings`;
   tag filters in the builders and Learn hub; domain scorecard in the examiner email (server derives
   tags from question ids, never from the browser).
2. **Configuration:** the per-link options above; typed site config and `.env.example`.
3. **Content, in order of value:** Security → Testing → Release & operations → additions to
   System design, AI and Agentic → new challenges and exam tasks.

## 6. Caveats from the survey
- Several operations documents describe a *target* (canary, rollback, CI cost plan), not shipped
  behaviour. Teach them as "as-is versus target".
- Some folders named in the repo's docs are empty or stubs; the readers corrected for this.
- Items marked *lead* assume experience running a system in production; keep them out of junior
  assessments (the `level` tag makes that a filter, not a judgment call).
