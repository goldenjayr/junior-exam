---
target: lesson page in-lesson practice
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/learn/[track]/[lesson]/page.tsx"
target_fingerprint: "sha256:a02a481b1a1b20721fc3da68eb8f5235cd3bb3cb7e76f414e253c18e3cad3e0d"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/learn/[track]/[lesson]/page.tsx
timestamp: 2026-12-09T22-53-59Z
slug: app-learn-track-lesson-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent)

Target: lesson page with in-lesson practice (Quick check mid-walkthrough, inline end quiz).

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 3 | Order question: Check disabled on the default order with no reason |
| 2 | Match real world | 3 | |
| 3 | User control | 2 | Quick check has no retry or continue |
| 4 | Consistency | 3 | Single checkpoint carries full quiz chrome (1 / 1, tags) |
| 5 | Error prevention | 3 | |
| 6 | Recognition over recall | 2 | Score does not say which questions were missed |
| 7 | Flexibility | 2 | Full practice quiz link only after finishing |
| 8 | Minimalist design | 3 | Prompt outranks the Quick check heading |
| 9 | Error recovery | 2 | Wrong choice not marked against the correct one |
| 10 | Help | 3 | |
| **Total** | | **26/40** | Acceptable |

Design specificity: mostly specific (real IAM policy hotspot, leaked-key ordering); generic quiz chrome and plain score card.
Deterministic scan: CLI detect on 6 files: 0 findings. Browser overlay (injected inline; COEP blocked the cross-origin script tag): line-length x4 per lesson on existing lesson prose (60ch/62ch render at 86-91 chars), nested-cards on the hotspot code panel inside the question card (false positive: a code surface, not a decorative card).

Priority issues
- [P1] Quick check is a dead end: no retry, no continue. Fix: Try again + Keep reading link to the next step. (clarify)
- [P1] Score card gives no diagnosis. Fix: list each question with right/wrong and link misses to their explanation. (clarify)
- [P2] Inverted hierarchy and full quiz chrome in the single-question check. Fix: drop counter/tags for one question. (distill)
- [P2] Answer reveal: correct hotspot lines and order not shown in place; wrong pick not marked. Shared quiz inputs. (clarify)
- [P2] Order question Check disabled without a reason. Fix: say "move an item to answer". (harden)

Personas: first-timer can't tell whether to retry or read on after a wrong check; screen reader users get hotspot lines without aria-pressed and unnamed Move up/down (existing components); power user must finish to reach the full quiz.

Minor: long feedback on red background in dark mode; Try again could carry more weight below full score; existing lesson prose line length.
