# Quiz bank review — 2026-12-03

Scope: all 392 quiz questions across 17 topics, with the 42 newest (rendering, UI/UX, AI,
agentic) reviewed with extra care. The goal: every question builds judgment you need when an
agent writes the code, has exactly one defensible answer, and teaches something after you answer.

## How it was reviewed

- Six independent reviewers, one per group of banks, each told to be strict and to fix in place.
- Answers were checked against the installed versions, not memory: Next.js 16.2 (bundled docs),
  React 19.2, TypeScript 5.9, Tailwind 4.3, Node 25, PostgreSQL via PGlite, Python 3.12 semantics.
- Code questions were **run**: every JS/TS/React/Node/Python output, snippet and hotspot
  question; every SQL question in real Postgres; Tailwind behaviour by compiling the classes.
- Fact-checked again by hand afterwards for the riskiest claims (Next 16 caching APIs,
  Proxy runtime, Tailwind v4 `ring` width and `hover:` media query, class order, SQL outputs).
- A new test, `lib/quiz/bank-integrity.test.ts`, now enforces the structure on every run.

## What was wrong (patterns, not one-offs)

| Problem | How common | Example |
| --- | --- | --- |
| Joke or throwaway wrong answers ("Git requires it", "a GPU driver") | Most of the older banks | Easy to answer by elimination, so the question measured nothing |
| Correct answer was the longest / most hedged option | Very common | A test-wise learner could guess without knowing |
| Trivia instead of judgment ("what does CSS stand for", "which keyword declares…") | ~40% of older questions | Replaced with a scenario on the same subject |
| Answer given away by the prompt or a hotspot label ("click the TDZ line", "img missing alt") | ~15 questions | Labels neutralised |
| Missing explanations | 20 questions | Every question now has one |
| Outdated or wrong for current versions | ~15 questions | Tailwind v3 facts (`bg-opacity`, `flex-1` math, 3px `ring`), Next.js `revalidateTag` without a profile and no `updateTag`, "JSX is sugar for `React.createElement`", `noopener` advice browsers already apply |
| Two defensible answers | ~10 questions | e.g. TS `String` vs `string`, `interface` vs `type` with `implements` |
| Duplicates of other questions | 8 questions | Replaced with new subjects (async/await ordering, `forEach(async)`, `return` without `await` in try/catch…) |
| Difficulty label wrong | ~35 questions | Re-rated in both directions |

## Result

- All 392 questions changed (at minimum a rewritten explanation); 233 were replaced with better
  questions on the same subject. Ids, topics, presets and Learn links are unchanged, so nothing that points at a
  question broke.
- Every question has an explanation that says why the right answer is right **and** why the most
  tempting wrong answer is wrong.
- Distribution: 118 easy · 229 medium · 45 hard.

Per bank (reviewed / changed / replaced): JavaScript 48/48/17 · TypeScript 42/42/11 ·
React 30/30/25 · Node 25/25/19 · Python 30/30/18 · HTML 25/25/17 · CSS 25/25/13 ·
Tailwind 25/25/16 · UI/UX 10/10/2 · PostgreSQL 25/25/19 · Prisma 25/25/21 ·
Architecture 18/18/14 · DevOps 16/16/14 · Next.js 16/16/10 · Rendering 12/12/4 · AI 10/10/7 ·
Agentic 10/10/6.

## Visuals

18 new teaching diagrams (SVG, theme-aware, readable at phone width), built on one small kit
(`components/quiz/diagrams/kit.tsx`) so they share one visual language:

event loop · Node event loop phases · React render → commit → effects · references and shallow
copies · CSS box model · the cascade · server/client component boundary · stale-while-revalidate
vs `updateTag` · partial prerendering shell · tool-use trust boundary · RAG pipeline · context
window and prompt caching · the agentic slice loop · N+1 queries · queue with retries, DLQ and
idempotency · request waterfall vs `Promise.all` · expand-and-contract migrations · index scan vs
sequential scan.

**New: diagrams after answering.** A diagram that explains the answer would spoil the question,
so questions can now carry an `explainIllustration` that appears under the explanation once
answered (practice mode and cheat reveal). 62 questions use one, mapped only where the diagram
explains the exact point being tested; the mapping lives in
`lib/quiz/explain-diagrams.ts`. In "hidden label" mode diagrams show only numbers — no captions or
notes that could leak the answer.

**Learn hub:** 17 lessons now show the matching diagram under the mental model
(`lib/learn/diagrams.ts`). On phones, these and the after-answer diagrams run edge to edge so the
smallest label renders at ~10.4px instead of ~8.7px.

**Design critique (Impeccable, two independent assessments, run twice):** 17/28 → 19/28, no
detector findings in the diagrams. The critiques caught diagrams that taught a subtly wrong idea,
all fixed: a callback drawn on top of the running script (event loop), check-then-act idempotency,
"history changes every call" (it's an append-only, cacheable prefix), tool results drawn as
trusted text, the alias/copy names swapped against Q30, a "1 transaction" claim that can't hold
for emails. Snapshots are in `.impeccable/critique/`.

**Also fixed on the pages that show them:** `muted-fg` text and the green Submit button now meet
WCAG AA contrast, 10px chips are 11px, lesson headings no longer skip a level, long lines are
capped, and the "Concept N of M" kicker moved into the breadcrumb.

## Guardrails added

`bank-integrity.test.ts` fails the build if any question:
- has a duplicate id, or an answer id that doesn't exist among its options;
- lacks an explanation;
- uses "all/none of the above" or duplicate option labels;
- has an order/match question that isn't one-to-one, or hotspot lines outside its code;
- references an unknown diagram;
- is missing from a preset or Learn lesson that points at it.

## Judgment calls worth knowing

- Some questions now test current-version behaviour on purpose (Next.js 16 Cache Components,
  Tailwind v4, Prisma 7, React 19). They will need a pass when those major versions move.
- AI questions avoid model names, prices and exact limits so they don't go stale.
- A few free-text answers accept many spellings (e.g. React 102 accepts 15); an unusual but valid
  answer can still be marked wrong. Practice mode shows the expected answer, so the cost is low.
- 3 questions changed type: 407 and 421 (true/false → single choice, the true/false version was too
  easy) and Tailwind 82 (hotspot → single choice).

## Round 2 — more visuals, and tags (2026-12-03)

**More visuals where they teach.** 62 new diagrams on the same kit take the total to 80, and
166 of the 392 questions now have a visual (it was 85). Only questions where a picture beats text
got one: layout and box-model questions, rendering and data flow, SQL joins and ordering, React
re-render and key behaviour, TypeScript narrowing and the type lattice, event-loop-style timelines,
and all of the UI/UX questions (hierarchy, states, spacing, tokens, optimistic UI).

Coverage by topic (questions with a visual / total): JavaScript 16/48 · TypeScript 11/42 ·
Tailwind 9/25 · React 13/30 · HTML 9/25 · CSS 16/25 · Node 6/25 · PostgreSQL 11/25 · Prisma 8/25 ·
Python 4/30 · Architecture 11/18 · Next.js 13/16 · DevOps 10/16 · Rendering 10/12 · UI/UX 7/10 ·
AI 7/10 · Agentic 5/10. The rest are definition, syntax or recall questions where a diagram would
be decoration.

Three diagrams also appear *with* the question, in a problem-only mode, because showing the broken
state doesn't give the answer away: the six-primary-buttons panel (393), three cards with ragged
padding (395) and the numbered box model (196). Everything else shows after answering.

**Tags and settings.** Every question, lesson, design challenge and exam problem now carries
`level`, `skill`, `domain` and `audience` tags (derived from topic and difficulty, with explicit
overrides where the default is wrong). Settings control when tags show; in an assessment they stay
hidden until the question is answered. Level, domain and skill filters are in the quiz builder and
Learn hub, and the examiner email gains a per-domain skills profile computed on the server from
question ids.

Design critiques (Impeccable, two independent assessments each): settings and tags 23/36 on the
first pass, with every finding fixed (the admin filter panel hiding the list on phones, "Mid"
reading as a duplicate of "Medium", an unexplained chip shape code, a footer theme toggle with no
visible focus). Snapshots are in `.impeccable/critique/`.
