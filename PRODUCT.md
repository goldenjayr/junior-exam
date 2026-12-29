# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **The Mac popup (`mac/`):** the repo owner only, at work on their own Mac, answering one question between tasks. Confirmed 2026-12-29.
- **The web app:** junior candidates taking exams and quizzes from an examiner's link, and developers practising on their own. Inferred from the repo, not confirmed.

## Product Purpose

Browser-based coding exams and knowledge quizzes, plus lessons that explain the answers. The Mac popup asks a question from the same bank at surprise moments, so its owner stays sharp without setting time aside.

## Operating Context

The popup opens in the middle of the screen and takes the keyboard, by the owner's choice. It must earn that: random but infrequent, only while they are working, never mid-sentence or during a call.

## Capabilities and Constraints

- One question bank (`lib/quiz`), shared by the site and the popup.
- The popup works offline and needs no server.
- Built and run locally. No Apple signing, installer or team distribution.

## Product Principles

1. One question at a time, then get out of the way.
2. Settings explain their effect in plain words and have no broken state.
3. The explanation matters more than the score.

## Accessibility & Inclusion

No product-specific need was stated. Work to WCAG 2.2 AA, keyboard first.
