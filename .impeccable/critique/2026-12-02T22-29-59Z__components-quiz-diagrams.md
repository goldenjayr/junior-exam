---
target: quiz teaching diagrams
total_score: 17
max_score: 28
na_heuristics: 1,3,7
p0_count: 0
p1_count: 2
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/components/quiz/diagrams"
timestamp: 2026-12-02T22-29-59Z
slug: components-quiz-diagrams
---
# Critique: components/quiz/diagrams (18 teaching diagrams)

## Design specificity
Authored for this product: real API names and concrete numbers (revalidateTag(tag,'max') vs updateTag, :where(#nav) a = 0,0,1, 101 vs 2 round trips). Weaknesses: diagram picked by topic rather than the misconception tested (Q93, Q347, Q215); same row-of-boxes layout repeated; footers duplicate figcaptions.

## Heuristics (0-4)
| # | Heuristic | Score |
|---|---|---|
| 1 | Visibility of system status | n/a |
| 2 | Match with real world | 2 |
| 3 | User control | n/a |
| 4 | Consistency | 3 |
| 5 | Error prevention | 2 |
| 6 | Recognition over recall | 3 |
| 7 | Flexibility | n/a |
| 8 | Aesthetic & minimalist | 2 |
| 9 | Recover from errors | 2 |
| 10 | Help & documentation | 3 |
| | Total | 17/28 |

## Priority issues
- [P1] Technically misleading: EventLoop callback stacked on script; QueueRetry check-then-act; ContextWindow history "changes every call"; SwrTimeline time window grouped with data change; ToolTrustBoundary tool result drawn as trusted.
- [P1] 11px annotations render ~8.7px at 390px width.
- [P2] Arrowheads scale with stroke and swallow 10-unit gaps.
- [P2] Off-target diagram mapping (Q93, Q347, Q215).
- [P2] Blank modes leak: BoxModel DevTools colours; blankFocus variants keep answer-bearing annotations.

## Detector evidence (Assessment B)
CLI detect on diagrams: exit 0, 0 findings. Overlay: overused-font (site-wide Geist), straggler in lesson brief paragraph, line-length in quiz explanation. SVG bbox: no overflow/overlap on 4 rendered diagrams.

## Persona red flags
Agent supervisor would adopt check-then-act idempotency and trust tool results. Mobile user can't read 8px annotations. Junior can't read the specificity table (no header, misaligned).
