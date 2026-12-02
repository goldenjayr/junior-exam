# Platform assessment — 2026-12-02

Scope: whole app (exams, quizzes, playground, admin, submit API), the System Design
Builder in depth, and the new Learn hub. Method: two independent code reviews, hands-on
browser testing at phone/tablet/laptop widths, and fixes verified by tests, lint, a
production build, and fresh-tab console checks.

**State after this pass:** 164/164 tests, ESLint clean, `next build` succeeds, no console
errors on quiz, exam, builder (practice + timed), admin pages, playground, or Learn.

## What was wrong, and what changed

### Security & integrity (highest impact)

| Problem | Fix |
| --- | --- |
| `/api/submit` was an open email relay: no validation, numbers interpolated raw into HTML — anyone could make the company Gmail send phishing HTML to examiners | Body validated (400), all fields escaped/coerced, size caps (413), per-IP rate limit (429), unknown `kind` / empty results rejected |
| Candidates could add `?cheat=1` to assessment links and see every answer | Ignored in quiz assessment mode and timed design challenges; exam (no practice mode) still allows it but the email is flagged `[cheat mode]` |
| Time limit reset by opening a new tab or editing `t` in the URL | Start time stored in localStorage, keyed without `t`; limit recomputed from the link |
| Candidate JS could `postMessage` a fake "passed" result or stub `performance.now` | Runner shadows both and only accepts messages carrying a per-run nonce |
| System design scores were computed in the browser and trusted | Builder sends the full graph; the server re-scores it and lists every component and arrow in the email |
| Practice drafts / revealed answers pre-filled timed challenges | Timed challenges use a separate draft |

### Correctness

- Order questions were auto-answered on view, so in assessment mode skipping one locked a
  wrong answer. Now only a real move counts.
- Next.js quiz items said Middleware runs "at the edge" — wrong for Next 16 (`proxy.ts`,
  Node runtime by default). Six questions + the diagram updated.
- Python's 8s timeout included the first Pyodide download, so slow networks reported an
  "infinite loop". Timeout now starts after the worker is ready.
- Exam emails showed option ids ("Answer: b") — now show the answer text.
- Double-clicking Submit sent duplicate emails — buttons now lock while sending and after success.
- Hydration mismatches on `/quiz`, `/exam`, `/admin`, `/admin/system-design`, playground,
  theme switcher — all client-only-gated.
- Invalid exam ids silently loaded the whole bank — now shows "no problems".

### System Design Builder — validator

Hollow designs used to pass. Now:
- Rate Limiter, File Storage, Push Notifications require the components to be **connected**
  on the request path (not just present).
- The standard **cache-aside** layout (service → cache, service → DB) now passes; before,
  only cache → DB did.
- Clients talking directly to the cache are rejected, like direct DB access.
- A queue fed only by a worker no longer counts; the producer must be reachable from a client.
- An unconnected load balancer no longer counts as redundancy.
- Empty canvas scores 0 (was 17).
- Each weak dimension now explains **its own** failure ("↳ Add monitoring…") instead of one
  generic tip; failure tips come before starter tips.

### System Design Builder — usability

| Before | After |
| --- | --- |
| Drag-only; unusable by keyboard, tablet, phone | Click / Enter / tap to add. **Select a node, click the next component → added already connected** |
| No undo; delete mode removed on one click | Undo/redo (buttons + ⌘Z / ⇧⌘Z / Ctrl+Y), delete-selected, ⇄ reverse arrow |
| No arrowheads, yet direction decided pass/fail | Arrowheads, one-way handles, self-loops and duplicate edges blocked |
| Every edge was "request" | "Connect as" picker: request / async / data / observe — also re-types selected edges |
| Canvas squeezed to ~190px on tablets | Below laptop width, palette and brief become drawers; canvas gets the full width |
| Hints only for some requirements | Hint ladder targets requirements your design currently fails |
| Copy report only | Copy report + **Copy AI review prompt** (paste into any LLM for a senior-architect critique: request walk-through, bottlenecks, capacity math, trade-offs, an interviewer question) |
| Submit status hidden behind the time's-up overlay | Status shown in the overlay; resubmit blocked |

### New: Learn hub (earlier in this session)

`/learn` — 5 tracks, 43 concepts (agentic workflow, rendering, system design, UI/UX, AI
engineering), each with an agent brief, review checklist, and practice quiz; 42 new quiz
questions and 5 presets. Cross-linked with the builder.

## Known limits (deliberately not done)

1. **Email doesn't send locally** — Gmail rejected the credentials in `.env`
   ("Username and Password not accepted"). Regenerate the app password.
2. **SQL exams can freeze the tab** (e.g. endless recursive CTE): PGlite runs on the main
   thread. Fix = move it to a worker with terminate-on-timeout (~100 lines).
3. **Everything is client-side.** Cheat, timers, and grading can still be tampered with by a
   determined candidate. Real fix: signed links + server-side start times + server grading.
   The emails now flag cheat mode and re-score designs, which closes the cheap routes.
4. **Shared machine**: a second candidate using the same link on the same computer inherits
   saved answers.
5. **Rate limit is per server instance** (in-memory). Needs Redis/KV on multi-instance hosting.
6. **No React reference solutions** for exam problems 28–33.

## Recommended next steps (highest leverage first)

1. **Accounts + server-side storage** — unlocks real progress tracking for Learn, team
   dashboards, tamper-proof timers/grading, and shared-machine safety. Everything in "known
   limits" 3–5 depends on this.
2. **AI review in-app** — the "Copy AI review prompt" button is the manual version. With an
   API route + key, the builder (and quiz explanations) can return the critique inline.
3. **Capacity estimation step** in design challenges (QPS, storage/year) — the missing piece
   between "boxes connected" and real interview-grade design.
4. **Sandbox mode + share link** for the builder — free-form designs your team can review
   together, not only graded challenges.
5. **PGlite in a worker** (limit 2).
