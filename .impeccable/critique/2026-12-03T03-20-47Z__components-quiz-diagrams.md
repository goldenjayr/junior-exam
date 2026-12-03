---
target: quiz teaching diagrams
total_score: 26
max_score: 36
na_heuristics: 5
p0_count: 0
p1_count: 3
target_identity: "file:/Users/dongje/dongje/personal/basic-technical-interview/components/quiz/diagrams"
timestamp: 2026-12-03T03-20-47Z
slug: components-quiz-diagrams
---
# Re-critique: components/quiz/diagrams (~62 new teaching diagrams)

## Design specificity
Specific to the product: mechanisms, not decoration (stale-closure ticks, key reconcile, LEFT JOIN row loss, readiness vs liveness timelines). One kit, one visual language (violet = notice, dashed red = failure, green = good, text always accompanies colour). The three problem-only with-question diagrams (393, 395, 196) show the premise without the answer.

## Heuristics (0-4), 9 applicable
Visibility 3 · Match with real world 3 · User control 3 (Diagrams switch in Settings) · Consistency 3 · Recognition 3 · Flexibility 3 · Aesthetic 3 · Error recovery 2 (q222 taught a misleading recovery model) · Help 3. Total 26/36.

## Priority issues found (all addressed after this snapshot)
- [P1] q222 TxnAbort showed the earlier INSERT as saved -> INSERT now "rolled back later", note says COMMIT rolls back the whole transaction.
- [P1] q50 UtilityTypes lacked Required -> added.
- [P1] q123 (alt on a button) and q77 (centering) mapped to diagrams that don't depict their point -> unmapped.
- [P2] q235 JoinFanOut arrows mis-targeted -> one JOIN arrow, both user-1 rows highlighted.
- [P2] q213 closing line contradicted the visual -> reworded ("filter in ON to keep Linus").
- [P2] q198 implied ellipsis -> no ellipsis claim.
- [P2] label collisions (FlexAxes, HookState, StickySessions, LabelFor, SkipLocked, Positioning, TokenLayers, ValidationTiming, BoxSizing) -> repositioned/resized.
- [P2] q397 showed only light values -> dark values added.
- [P2] diagrams touched the viewport edge on phones -> inner padding.
- [P2] admin builder: "copy link" unreachable on a phone -> fixed bottom bar with count, Options and Copy link.
- [P2] Learn "My level" duplicated the level pill -> pill marked "· you".
- [P3] strict-mode note, `is` operator wording, settings key only names shapes that are on, stray separator.

## Detector evidence (Assessment B)
CLI: exit 0, 0 findings. Overlay: overused-font (site-wide), Admin kicker (shared). Real defects found and fixed: the cheat "Show answer" panel had light text on a light background in dark mode (1.1:1), a missing React key in GalleryWrap, red text on red tint at 3.96:1 in light mode (red-700 now), and diagram text rendering at 6-8px in the reveal panel on phones (diagram now renders full width, min 10.2px; all sizes raised to >= 11 units).

## Persona red flags
Reviewer who knows PostgreSQL would have caught q222 (fixed). Junior on a phone: dense diagrams now at >= 10px. Examiner on a phone could not reach "copy link" (fixed).
