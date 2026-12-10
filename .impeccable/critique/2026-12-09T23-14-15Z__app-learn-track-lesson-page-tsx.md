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
timestamp: 2026-12-09T23-14-15Z
slug: app-learn-track-lesson-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent). Run 4: wrong quick check hides the answer behind Show answer; Try again is the primary action.

Scores: 1:3 2:3 3:3 4:2 5:3 6:2 7:2 8:3 9:3 10:3 = 27/40.
Deterministic scan: CLI 0 findings; overlay unchanged across load, "Not quite" and Show answer states (existing line-length, nested code panel, Geist; dark-glow is the overlay itself).

Priority issues (fixed after this run: Try again hidden once the answer is shown; score list renders inline code)
- [P1] Score list raw backticks / inconsistent summaries. (clarify) — backticks fixed
- [P1] Show answer does not mark the answer in place (shared inputs). (polish)
- [P2] "Not quite" appears twice after reveal; red explanation hard to read (shared FeedbackBurst). (quieter)
- [P2] See why leaves the lesson. (layout)
- [P3] Flat result card; Mark as learned regardless of score. (delight)
