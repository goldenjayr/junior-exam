---
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/app/live/page.tsx"
target_fingerprint: "sha256:536ddae6d38d5c1601c7990d91d8284f235154f6aa89fbfa7705305afabd054a"
target_path: /Users/dongje/dongje/personal/basic-technical-interview/app/live/page.tsx
timestamp: 2026-12-10T15-27-32Z
slug: app-live-page-tsx
---
---
target: live team quiz, all question types
total_score: 23
max_score: 40
na_heuristics: 
p0_count: 1
p1_count: 2
---
Method: dual-agent (A: design review sub-agent · B: detector + browser overlay sub-agent). Run 5, scoped to playing all 9 question types live (snippet, hotspot, fill, output, order, match added) plus case-study briefs and diagrams.

Scores (A, before fixes): 1:3 2:2 3:2 4:2 5:3 6:3 7:1 8:3 9:2 10:3 = 23/40 (lower than run 4 because the scope is new and wider).
Deterministic (B): CLI 0; overlay only site-wide overused-font; contrast: muted-fg on card-muted 4.35 (light) fail; opacity-35 hover dimming below 3:1 (transient state).

Priority issues
- [P0] Unsubmitted typed/ordered/matched answers lost at timeout. — fixed: phone sends a started answer in the last second (verified: unsubmitted "dirname" scored +525)
- [P1] Same time for typing/dragging as for a tap. — fixed: fill/output ×1.5, order/match ×2 (secondsFor, tested); noted under the seconds control
- [P1] Order/match boards read like vote boards. — partly: neutral bars + caption; fraction labels open
- [P2] Hotspot region labels leaked hints in the phone payload. — fixed: only line ranges sent (tested)
- [P2] Output answers rendered as prose. — fixed: output counts as code
- [P2] Typed wrong answers shown on the shared screen. — open (follow-up: hide-wrong-typed toggle)
- [P3] "letter they chose" copy wrong for letterless types. — fixed
- [P3] "(you)" muted on card-muted 4.35. — fixed (text-subtle)
- [P3] Host code text-sm on a shared screen; match columns unlabelled. — open
Re-verified after fixes: tsc/eslint, tests, detect [], ui-qa exit 0 on /live and /live/join; full games played across all 9 types.
