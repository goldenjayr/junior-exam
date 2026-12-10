---
target: lesson page in-lesson practice
total_score: 27
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/learn/[track]/[lesson]/page.tsx"
target_fingerprint: "sha256:5e20f73256dc4f0bbcd5f1fdb351e75695d2f7ba88ef732407b32565b80b3abf"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/learn/[track]/[lesson]/page.tsx
timestamp: 2026-12-09T23-01-26Z
slug: app-learn-track-lesson-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent). Run 3, final state: inline code rendering, bare lone question, Try again only after a wrong quick check.

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 3 | Wrong pick and correct lines not marked in place |
| 2 | Match real world | 3 | SINGLE / ORDER chips are internal wording |
| 3 | User control | 3 | |
| 4 | Consistency | 3 | |
| 5 | Error prevention | 3 | Order question requires a move before Check |
| 6 | Recognition over recall | 2 | Score rows show only the short question line |
| 7 | Flexibility | 3 | |
| 8 | Minimalist design | 2 | Saturated red feedback block, prose answer in monospace |
| 9 | Error recovery | 3 | See why opens a new tab |
| 10 | Help | 2 | |
| **Total** | | **27/40** | Acceptable |

Design specificity: mostly specific; feedback panel, score card and buttons are generic quiz parts.
Deterministic scan: CLI 0 findings. Overlay: line-length x4 per page (existing lesson prose, 60/62ch), nested-cards (hotspot code panel in question card, borderline), heading-rhythm x2 (prompt heading under its setup paragraph, intended pairing), overused-font Geist (incumbent), dark-glow (detector overlay, false positive).

Priority issues
- [P1] Try again after the answer was revealed is copying, not recall. Fix: on a wrong quick check, offer Try again and Show answer before revealing. (clarify)
- [P1] The quick check is often answered by the step right above it. Fix: place it after a gap or ask a transfer question. (distill / content)
- [P2] Wrong-answer styling too loud; correct/incorrect not marked inside the question (shared FeedbackBurst and inputs). (quieter + colorize)
- [P2] Score rows indistinguishable; See why could expand inline. (clarify)
- [P3] Keep reading only jumps to the next step directly below. (distill)

Personas: experienced dev finds the check answered above it; screen reader users get shifting order numbers and no per-item verdict (existing OrderList); anxious beginner meets a red panel after "it's fine".
