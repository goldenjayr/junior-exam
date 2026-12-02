---
target: quiz teaching diagrams
total_score: 19
max_score: 28
na_heuristics: 1,3,7
p0_count: 0
p1_count: 3
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/components/quiz/diagrams"
timestamp: 2026-12-02T22-38-59Z
slug: components-quiz-diagrams
---
# Re-critique: components/quiz/diagrams (18 teaching diagrams)

## Design specificity
Specific to this product: scenarios and names come from the course itself (#nav a specificity, updateTag vs revalidateTag(tag,'max'), Cart/QtyButton/Reviews, create_refund_request, 101 vs 2 round trips). One kit, one visual language.

## Heuristics (0-4)
| # | Heuristic | Score |
|---|---|---|
| 1 | Visibility of system status | n/a |
| 2 | Match with real world | 3 |
| 3 | User control | n/a |
| 4 | Consistency | 2 |
| 5 | Error prevention (spoilers) | 3 |
| 6 | Recognition over recall | 3 |
| 7 | Flexibility | n/a |
| 8 | Aesthetic & minimalist | 3 |
| 9 | Recover from errors | 2 |
| 10 | Help & documentation | 3 |
| | Total | 19/28 |

## Priority issues found (all addressed after this snapshot)
- [P1] References used `b` for the alias while Q30's `b` is the spread → renamed (same = a, b = { ...a }).
- [P1] QueueRetry "insert key + effect, 1 txn" wrong for email/CRM side effects → "dedupe by key" + UNIQUE keys.
- [P1] ExpandContract didn't show read/write per step → per-step old/new column usage, backfill state, step arrows.
- [P2] Cascade missing inline styles and "unlayered beats all" → added to rungs.
- [P2] Collisions (NodeEventLoop loop label, ServerClientBoundary children/Reviews arrows, RagPipeline label) → moved.
- [P2] Dashes/violet overloaded → conventions documented in kit; History segment tinted to match the cacheable bracket.
- [P2] getPrefs vs Q362 getRecs → renamed.
- [P3] Off-target mappings Q220, Q411 removed (earlier: Q93, Q347).

## Detector evidence (Assessment B)
CLI: exit 0, 0 findings. Overlay: overused-font (site-wide), one line-length on feedback text (fixed: 60ch). SVG: no overflow/overlap. 390px: smallest text 8.7px → fixed with edge-to-edge figures, now 10.4px.

## Persona red flags
Expert stress-tester would have caught the txn claim and missing inline rung (fixed). Mobile: legible at limit (10.4px).
