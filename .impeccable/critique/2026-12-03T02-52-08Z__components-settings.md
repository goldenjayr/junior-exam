---
target: settings page and tag system
total_score: 23
max_score: 36
na_heuristics: 9
p0_count: 0
p1_count: 1
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/components/settings"
timestamp: 2026-12-03T02-52-08Z
slug: components-settings
---
# Critique: settings page and tag system (components/settings, components/tags, Learn/admin filters)

## Design specificity
Mostly grounded: the spoiler rule is explained at the point of choice, the page separates what a user controls from what an examiner sets, and the Preview row says in words when tags appear. The panel/switch/segmented layout is a competent extension of the incumbent look rather than a distinct design.

## Heuristics (0-4)
| # | Heuristic | Score |
|---|---|---|
| 1 | Visibility of system status | 3 |
| 2 | Match with real world | 3 |
| 3 | User control | 2 |
| 4 | Consistency | 2 |
| 5 | Error prevention | 3 |
| 6 | Recognition over recall | 2 |
| 7 | Flexibility | 3 |
| 8 | Aesthetic and minimalist | 2 |
| 9 | Error recovery | n/a |
| 10 | Help and documentation | 3 |
| | Total | 23/36 |

## Priority issues (all addressed after this snapshot)
- [P1] Admin filter panel: a sticky ~540px wall that hides the list on phones. -> sticky only at lg, tag filters in a disclosure, "N of 392 · Clear filters" summary.
- [P2] Level chip next to difficulty reads as a duplicate ("Mid" beside "Medium"). -> "Mid level" label, title tooltips, sr-only kind prefix.
- [P2] Chip shape code never taught. -> key line in the Preview; constant chips (skill "Design", domain "Architecture") hidden on design cards.
- [P2] Learn "Match my level" low contrast, redundant, no count or clear. -> toggle chip, result count, Clear filters.
- [P2] Question card jumped when tags appeared. -> row height reserved.
- [P3] Settings on phones: switches under text, "Your level" in the Tags panel. -> switch rows are tappable labels with the control on the right; new Learning panel; assessments note in the Preview.
- Reset had no feedback. -> status text.

## Detector evidence (Assessment B)
CLI: exit 0, 0 findings. Overlay: overused-font (site-wide), low-contrast on the old "Match my level" link, admin kicker and nested card (pre-existing), three stragglers on the design lobby, footer theme toggle with no visible focus ring and 22px targets.

## Persona red flags
Candidate could read "Always" as overriding the assessment rule (now stated in the Preview). Examiner on a phone could not reach the question list (fixed). Screen-reader users heard chips without their kind (fixed). Large-text users saw chips shrink relative to body (chips now rem-based).
