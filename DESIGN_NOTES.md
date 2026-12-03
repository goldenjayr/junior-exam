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
