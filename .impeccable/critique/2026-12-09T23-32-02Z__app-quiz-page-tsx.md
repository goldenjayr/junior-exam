---
target: practice quiz finish screen
total_score: 25
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 2
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/quiz/page.tsx"
target_fingerprint: "sha256:90a16f84793bb6a1543f3b1d22b8819e14e710f1f66be0737945ae5caf0d63ca"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/quiz/page.tsx
timestamp: 2026-12-09T23-32-02Z
slug: app-quiz-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent). Target: practice quiz finish screen (PracticeResults, ResultList).

Scores: 1:3 2:3 3:2 4:2 5:3 6:2 7:2 8:3 9:3 10:2 = 25/40.
Deterministic scan: CLI 0 findings; overlay only the detector's own dark-glow on body (false positive). Light-mode contrast on the card passes AA (muted text 4.74:1, retry button 5.25:1).

Priority issues (fixed after this run: P0 retry label space, P1 Back to results from Review, duplicate correct pill hidden on results, full-score line plus "Pick the next topic", larger Review hit area)
- [P0] Retry label rendered "Retry the 3you didn't get" (JSX whitespace lost). (harden) — fixed
- [P1] Submit Results and name field louder than the result in practice mode. (distill) — open: examiner links use it
- [P1] Review is one-way. (clarify) — fixed
- [P2] Flat full-score ending, no next step. (delight) — partly fixed
- [P2] Boolean questions summarise as the claim sentence. (clarify) — open
Personas: power user stepping back to results (fixed); first-timer confused by Submit Results in practice; mobile Review tap target small (enlarged).
