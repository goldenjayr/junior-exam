---
target: live team quiz
total_score: 29
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 4
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/live/page.tsx"
target_fingerprint: "sha256:18ae6822c410584b2850b8925d20d2902121cd0e2a018de499fb47dd999ab5c3"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/live/page.tsx
timestamp: 2026-12-10T12-33-43Z
slug: app-live-page-tsx
---
Method: dual-agent (A: design review sub-agent · B: detector + browser sub-agent). Run 2 on the live team quiz, after: sticky phone countdown + collapsed long prompts, visible vote bars with %, End game + leave warning + host heartbeat/"lost contact", Space/Enter shortcuts, two-column reveal, "You picked", Join another game, capped question count, digit-only PIN.

Scores: 1:3 2:3 3:2 4:3 5:3 6:3 7:3 8:3 9:3 10:3 = 29/40 (Good; up from 26).
Design specificity: mostly specific (prompt collapsing on phones, letter contract, shared-screen PIN); the ending is generic.
Deterministic scan: CLI 0. Overlay (inline fetch, COEP blocks src): text-overflow of an inline code token in the reveal heading into the Top 5 column; low-contrast white on emerald-600 (3.7:1) on "+N points" and the right-answer badge; explanation ~87ch; overused-font Geist (site-wide); dark-glow = detector's own banner (false positive).

Priority issues
- [P1] Host reveal hides the payoff below the fold (full prompt repeated). (layout)
- [P1] Multi-select vote % divides by picks, not players. (clarify)
- [P1] "End game" in the lobby leads to an empty Final results; early end isn't labelled. (harden)
- [P1, detector] Reveal heading overflow into Top 5; emerald-600 contrast. (harden, colorize)
- [P2] Countdown flashes a stale value at each new question. (polish)
- [P2] Ending has no climax and no "what we missed" recap. (delight) — open, offered as follow-up

Persona red flags: Casey misses "Submit answer" below the fold on 5-option multi-select; Jordan has no QR and no scoring explanation; Sam gets 3.8:1 on the green verdict and no timer warning.
Minor: backticks literal in labels (pre-existing, shared with practice quiz); 5th option alone in 2-col grid; "Wrong" blunt; "pts" vs "points"; invalid fields not styled.
