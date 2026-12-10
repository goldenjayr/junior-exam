# Design notes

## Settings page and tag chips (2026-12-03)

Extension of the incumbent visual system (existing tokens, card/border style, Geist). No
PRODUCT.md or DESIGN.md exists in this repo yet; this page was built as a refinement, not a new
visual world. Recommended follow-up: run Impeccable `init` to capture product truth.

### References (Pablooo, desktop settings screens)

| App / screen | Borrow | Don't copy |
| --- | --- | --- |
| Cursor — Appearance | Rows of label + one-line description (left) and control (right), grouped in rounded panels under small section headings | Left navigation sidebar (our page is short), hue slider |
| Codex — Appearance | A live preview inside the settings so the effect is visible before leaving | Three-column theme editor, code diff preview |
| Mailchimp — Advanced settings | Radio options with plain, descriptive labels; spacing between groups | Split-screen layout, "use with caution" badge |
| Cursor — Agents | Descriptions that state the consequence of a setting; toggles for booleans, selects for longer lists | Nested sections, restart notices |
| Intent — Appearance | Segmented control for small fixed choices (Light / Dark / System) | Palette cards, decorative toggles |

Pablooo was reachable; five screenshots were fetched and inspected.

### Decisions
- One column, `max-w-2xl`, sections as bordered panels with `divide-y` rows. No cards inside cards.
- Segmented control (native radios, visually hidden) for "show tags" and "text size"; switch
  (`role="switch"`) for booleans; native `<select>` for "your level" (five options, long labels).
- Tag chips encode meaning by shape as well as text: level = filled, domain = outlined,
  skill = dashed. Text is always present; colour is never the only signal.
- Chip text is 11px (the detector's floor), contrast uses `text-subtle`/`text-foreground`.
- The one bold move: the live "Preview" row, which re-renders with the current choice and says in
  words when tags will appear.

## In-lesson practice on /learn lessons (2026-12-10)

Extension of the incumbent system: reuses the quiz's QuestionStage, FeedbackBurst and button
styles. Still no PRODUCT.md or DESIGN.md; Impeccable `context` allowed this as a scoped
refinement. Recommended follow-up remains Impeccable `init`.

Brief: subject, a lesson page that teaches one engineering concept; audience, developers preparing
for interviews and learning to direct coding agents; job, turn reading into recall by asking
questions while and right after they read.

### References (Pablooo)

| App / screen | Borrow | Don't copy |
| --- | --- | --- |
| Promova — lesson intro | Say up front that a quick test is part of the lesson | Full-screen stepper, pastel brand colours |
| Promova — practice (multiple choice) | A plain label for the practice part and a visible count of where you are | Pill answer chips, one-word-per-screen layout |
| Promova — practice (true/false) | Large, equal answer targets; one question in view at a time | Bottom-sheet answer bar, highlighted keyword colour |
| Flouze — quiz feedback | Verdict first, then a short "why", in the same card as the question | Coins, mascot hand, swipe-to-continue |
| TypeSafe — pop quiz | A small labelled check dropped into the reading flow | Blocking modal ("pass to continue"); we never gate reading |

Pablooo was reachable; the first two filtered searches returned nothing, and five screenshots from
the broader searches were fetched and inspected.

### Decisions
- Quick check: the lesson's easiest linked question, placed after the middle step of the
  walkthrough, inside a left-ruled block rather than another card around the question card.
- End quiz: the remaining linked questions, one at a time: Check answer, feedback in place, Next
  question, then a score with "Try again" and a link to the full practice quiz.
- Renders in the browser only (choice shuffles are random), with a fixed-height placeholder.
- Focus moves to the new question or score after Next / See your score / Try again.
- Fixed existing a11y issues the axe gate surfaced: code-panel line numbers in light mode
  (3.76:1 → slate-400), and glossary terms nested inside answer buttons (option labels are now plain
  text; prompts and explanations keep glossary links).
- Rejected: gating the walkthrough until the check is answered (punishes skimmers and re-readers);
  saving results (belongs with spaced review, not built).
- The one bold move: the quick check interrupting the walkthrough mid-way.
