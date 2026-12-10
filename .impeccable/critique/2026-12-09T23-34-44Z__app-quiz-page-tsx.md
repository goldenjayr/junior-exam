---
target: practice quiz finish screen
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/quiz/page.tsx"
target_fingerprint: "sha256:b26392994773045f21ea23385c7062471f4060cfbf8c27b22663089f19e3e68d"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/quiz/page.tsx
timestamp: 2026-12-09T23-34-44Z
slug: app-quiz-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent). Run 2 on the practice quiz finish screen, after: retry label spacing, Back to results from Review, duplicate correct pill hidden, full-score next step.

Scores: 1:3 2:3 3:3 4:2 5:3 6:2 7:3 8:2 9:3 10:2 = 26/40 (up from 25).
Deterministic scan: CLI 0; overlay only overused-font (site-wide Geist) and the detector's own glow.

Priority issues (fixed after this run: Submit Results hidden on practice results unless the link has an examiner; full score makes "Pick the next topic" primary)
- [P1] Submit Results / name field on practice results. (distill) — fixed
- [P1] No primary next step on a full score. (layout) — fixed; link goes to /learn, not the next lesson (quiz links carry no track)
- [P2] Review: explanation below the fold, correct answer not marked in place (shared inputs). (clarify) — open
- [P2] Short question line loses context ("What is the right fix?"). (clarify) — open
- [P3] Weak full-score celebration. (delight) — open
