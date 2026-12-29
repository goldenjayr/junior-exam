---
name: Junior Technical Assessment
description: Neutral grays and one blue, shared by the site and the Mac popup
colors:
  background: "#fafafa"
  foreground: "#171717"
  card: "#ffffff"
  muted: "#6b6b6b"
  border: "#e5e5e5"
  primary: "#2563eb"
  on-primary: "#ffffff"
  success-bg: "#f0fdf4"
  success-text: "#166534"
  danger-bg: "#fef2f2"
  danger-text: "#991b1b"
  dark-background: "#0a0a0a"
  dark-foreground: "#ededed"
  dark-muted: "#a1a1a1"
typography:
  title:
    fontFamily: "Geist, -apple-system, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Geist, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  md: "8px"
  lg: "12px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  hint:
    backgroundColor: "{colors.card}"
    textColor: "{colors.muted}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    padding: "8px 20px"
  verdict-correct:
    backgroundColor: "{colors.success-bg}"
    textColor: "{colors.success-text}"
    rounded: "{rounded.lg}"
  verdict-missed:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger-text}"
    rounded: "{rounded.lg}"
  page-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-foreground}"
  hint-dark:
    backgroundColor: "{colors.dark-background}"
    textColor: "{colors.dark-muted}"
  divider:
    backgroundColor: "{colors.border}"
---

## Overview

Quiet and neutral, so code, diagrams and answers carry the page. `app/globals.css` is the source of truth; this file records it.

## Colors

Grays do most of the work. Blue marks the primary action and the selected answer. Green and red appear only in a verdict, always with words.

## Typography

Geist on the site. The Mac popup uses the system font, since it lives among native windows. Monospace is for code only.

## Layout

A single column. The Mac popup is 640px wide, and its height follows the question:

```
+--------------------------------------+
| React, medium               Settings |
|                                      |
| [diagram, if any]                    |
| The question                         |
| [ answer ]                           |
| [ answer ]                           |
| verdict and explanation, once checked|
|--------------------------------------|
| Keyboard tip      Not now   [Check]  |
+--------------------------------------+
```

## Components

The popup's one distinctive piece is its settings: each choice answers back in a sentence ("About 4 questions in a full day of work, at random times").

## Do's and Don'ts

- Do reuse the quiz inputs and diagrams from `components/quiz`.
- Don't put a card inside the popup; the window is the card.
- Don't add scores, streaks or badges to the popup.
