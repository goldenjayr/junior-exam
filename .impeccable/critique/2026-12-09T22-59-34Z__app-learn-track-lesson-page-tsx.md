---
target: lesson page in-lesson practice
total_score: 25
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/learn/[track]/[lesson]/page.tsx"
target_fingerprint: "sha256:5e20f73256dc4f0bbcd5f1fdb351e75695d2f7ba88ef732407b32565b80b3abf"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/learn/[track]/[lesson]/page.tsx
timestamp: 2026-12-09T22-59-34Z
slug: app-learn-track-lesson-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent). Run 2, after adding Try again / Keep reading to the quick check, a per-question score list, the order-question hint and bare mode for a lone question.

Scores: 1:3 2:2 3:3 4:2 5:3 6:2 7:2 8:2 9:3 10:3 = 25/40 (different reviewer from run 1).

Deterministic scan: CLI 0 findings. Overlay: line-length x4-5 on existing lesson prose (60/62ch measure), nested-cards on hotspot code panel (false positive), overused-font Geist (incumbent system font), dark-glow from the detector's own overlay (false positive).

Priority issues
- [P1] Inline code shows raw backticks across prompts, explanations and steps. (typeset)
- [P1] Grading never marks the correct/incorrect choice in place (shared quiz inputs). (clarify)
- [P2] Feedback block heavy: full tint over long small text. (quieter)
- [P2] Score screen: See why leaves the lesson; Mark as learned regardless of score. (onboard)
- [P3] Empty space above prompt in the bare quick check; Try again shown after a correct answer; repeated diagram in Supabase feedback. (distill)

Personas: screen reader users get unnamed Move up/down and colour-only correctness (existing inputs); power users lack shortcuts; first-timers see SINGLE/ORDER chips and a red wall after "it's fine".
