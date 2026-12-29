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

## Live team quiz on /live and /live/join (2026-12-10)

Extension of the incumbent system (Geist, neutral tokens, card/border style, foreground-filled
primary buttons). Still no PRODUCT.md or DESIGN.md; Impeccable `context` allowed a scoped
extension. Recommended follow-up remains Impeccable `init`.

Brief: subject, a Kahoot-style live quiz over the existing question bank; audience, teammates
practising engineering knowledge together, often on a video call; job, get everyone into one
timed round fast and make "who got it right" obvious after each question.

### References (Pablooo)

| App / screen | Borrow | Don't copy |
| --- | --- | --- |
| XChat — set nickname | One field, one line of help saying who sees the name | Pill input, back-button chrome |
| Aurascope — leaderboard | Rank, name, score in one row; score right-aligned in tabular figures | Monospace everything, coloured rank numbers, card per row |
| Flouze — true/false feedback | Verdict word first and large, then the short "why" | Mascot hand, coins, swipe-to-continue, neon green |
| Passporter — invite | The share link in a field with a copy action right beside it | Illustration circle, tinted panel around it |
| Flouze — level complete | One big score, then the breakdown underneath | Sunburst background, stars |

Pablooo was reachable; five screenshots from three unfiltered searches were fetched and inspected.

### Decisions
- The one bold move: the lobby PIN set huge in Geist Mono (clamp 3.5–8rem), split 3+3 so it
  can be read aloud across a room or a video call.
- Answer options carry a letter badge (A–D) on both the host screen and the phone, so remote
  players can say "B" out loud; colour is never the only signal. No Kahoot shapes or colours.
- Phones show the full question and option text (unlike Kahoot): teammates on a call may not
  see the shared screen clearly.
- Right answers: emerald border + the word "Correct"; vote counts as numbers plus a bar.
- Segmented controls use `text-subtle` for unselected options: the shared `switcher-fg` grey is
  3.97:1 on `switcher-bg` and failed axe.
- Rejected: QR code on the lobby (needs a dependency; the copy-link + PIN covers it), streak
  bonus (Kahoot classic doesn't award one), partial credit on multi-select (all-or-nothing via the
  existing grader).

### Critique runs (Impeccable, dual-agent)
- Run 1: 26/40. Fixed: phone answers below the fold (sticky clock, collapsed long prompts), invisible
  dark-mode vote bars, no End game / host-left state, small host type, flat verdict.
- Run 2: 29/40. Fixed: reveal shows only the question line, multi-select % of voters not picks, lobby
  "Cancel game", "Ended early, after N of M", stale countdown flash, white-on-emerald contrast
  (now emerald-700), reveal heading overflow.
- Run 3 (final): 29/40, detector clean. Fixed after: inline code rendered via GlossaryText on reveal,
  options and explanations; collapsible code on the reveal; multi-select toggle race.
- Open (follow-ups): ending celebration + "what we missed" recap + play again; larger host type and a
  QR code for downscaled screen shares; fuller phone answer pad and hiding the footer mid-game;
  removing a player from the lobby.

### Game options (names reveal, scoring, order)
- One three-way choice instead of two checkboxes: "show who picked what" only makes sense if names are shown,
  so Off / Who got it right / Who picked what is a single radio group with a thumbnail of the reveal.
- Picks show as letter badges on each name (visible on a screen share without hover); pointing or tapping links
  a name to its answer and back. Tap pins, for touch and keyboard.
- Players are told in the lobby what the host's screen will reveal about them, in every mode.
- Rejected: remembering options between games (localStorage + hydration effect for little gain), auto-advance,
  hiding the question text on phones, partial credit. Open: change options from the lobby; "hide names" mid-game.

### All question types live
- Reuse the practice answer inputs on the phone (controlled value/onChange) with one sticky Submit; no new input UIs.
- One reveal board for every type: rows = options (choice), grouped typed answers (model answer first, 4 wrong
  groups, "N other answers"), the right order (bars = placed this step), or the right pairs (bars = matched).
- Order items and match targets are always shuffled, whatever the shuffle option; hotspot labels never leave the host.
- Typing gets 1.5× time, ordering/matching 2×; a started-but-unsent answer is sent in the last second.
- Open: hide wrong typed answers on the shared screen; larger host code; labelled match columns; partial credit.

## Mac popup and its settings (2026-12-29)

Brief: subject, one question from the quiz bank; audience, the repo owner at work on their Mac; job,
answer it, learn why, and get back to work. Extension of the incumbent system: reuses QuestionStage,
QuizIllustration and FeedbackBurst.

### References (Pablooo)

| App / screen | Borrow | Don't copy |
| --- | --- | --- |
| Pool — quiz | One question owns the window; the chosen answer is unmistakable | Serif display type, speckled background, glowing round buttons |
| Flouze — quiz feedback | Question stays visible above the verdict and the reason | Coins, mascot hand, swipe to continue |
| Mailchimp — popup frequency | "How often" as plain-language choices, not numbers of minutes | Rule builder, "use with caution" badge |
| Intent — general settings | Label and consequence on the left, control on the right, thin dividers | Sidebar navigation; one short page needs none |
| Nocal — preferences | Descriptions that say when a setting helps | Upsell row, tinted sidebar icons |

The filtered `quiz` search returned nothing, so the unfiltered results were used.

### Decisions

- Motion: feeling is "tap on the shoulder". The only entrance is the system's own alert animation on the
  window. The verdict keeps its existing pop.
- "Nothing picked" means "everything", so topic and difficulty filters cannot reach an empty state.
- System font instead of Geist, because the popup sits among native windows.
- Critique (two isolated reviews, first pass 29/40): Return and Escape could throw away the explanation or a
  half-finished answer, unfinished matches could be submitted, and number keys had no visible numbers. All fixed.
- Left alone because the website shares them: marking the right option inside the list, and True/False turning
  green or red before checking.
- "On a call" means one app is both listening and playing sound. The microphone alone is held all day by
  "Hey Siri" and similar apps, which would have silenced every question.
