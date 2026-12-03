---
score: 21
max: 28
p0: 0
p1: 0
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/components/quiz/diagrams"
timestamp: 2026-12-03T10-19-59Z
slug: components-quiz-diagrams
---
# Critique: system design diagrams and case-study panel

Target: components/quiz/diagrams (CircuitBreaker, RetryJitter, Outbox, ReplicationLag, HotPartition, TokenBucket) and the case-study panel in components/quiz/QuestionStage.tsx.

## Assessment A (isolated design review): 18/28, then 21/28 after fixes
Round 1 P1s fixed: TokenBucket drew a leaky bucket (now Limiter gate + "take 1" from bucket); TokenBucket refill head hidden (fixed); HotPartition hot path drew weaker than cold paths (now 6px violet, line weight = traffic).
Round 1 P2s fixed: ReplicationLag fix was prose (now a drawn "fix: read here → B" path); duplicate in-SVG footers vs captions (removed); case-study panel lacked position/hierarchy (eyebrow "Case study, part k of n", h2, divider).
Round 2 P2s fixed after re-score: hot-path arrowhead lost at 6px (kit now has a large marker for width > 3); "part k of n" counted the whole bank (now counts the session, hidden when one part).
Round 2 P3s fixed: ReplicationLag arrowheads crowded on Primary; Outbox dual-write box labelled "instead of this dual write:"; HotPartition box/line now one colour.
Open, out of scope (pre-existing, kit-wide): 11-unit diagram text renders ~10px on phones; empty tag reserve row; disabled button contrast in dark mode; no collapse for the repeated brief.

## Assessment B (isolated detector + browser evidence)
impeccable detect --json on files and both URLs: [] . Live detect.js overlay: only `overused-font` (Geist, app-wide, pre-existing). ui-qa: 0 serious/critical axe, no overflow, 3 viewports x light/dark, both pages. Earlier detector findings fixed before B ran: placeholder contrast 3.4:1 (now muted-fg), nested card, skipped heading, line length.

## Synthesis
Both agree: consistent kit language, colour never the only carrier. Detector-only catches: placeholder contrast, line length. Review-only catches: the three teaching-correctness errors, which no detector can see. No P0/P1 open.
