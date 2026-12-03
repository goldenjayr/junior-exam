import type { QuizQuestion } from "../types.ts";

export const tailwindQuestions: QuizQuestion[] = [
  {
    id: 61,
    type: "single",
    topic: "tailwind",
    difficulty: "medium",
    prompt:
      "An agent built a color badge like this. A few colors render, but most badges have no background. Why?\n\n```tsx\n<span className={`bg-${color}-500`}>{label}</span>\n```",
    options: [
      { id: "a", label: "React doesn't allow template literals in className" },
      { id: "b", label: "Tailwind only generates class names it finds whole in source" },
      { id: "c", label: "Each color must be declared in @theme before use" },
      { id: "d", label: "Production builds strip classes not written in CSS files" },
    ],
    correctId: "b",
    explanation:
      "Tailwind scans source files as plain text and only generates classes that appear as complete strings, so `bg-${color}-500` produces nothing unless that exact class exists elsewhere. Map values to full names instead, e.g. `{ red: \"bg-red-500\", blue: \"bg-blue-500\" }`; the default colors are already in the theme.",
  },
  {
    id: 62,
    type: "single",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "A toolbar's buttons should sit side by side in one row with 0.5rem (8px) between them. Which classes on the toolbar do that?",
    options: [
      { id: "a", label: "flex-row p-2" },
      { id: "b", label: "flex gap-2" },
      { id: "c", label: "inline gap-2" },
      { id: "d", label: "d-flex gap-2" },
    ],
    correctId: "b",
    explanation:
      "`flex` sets display: flex and `gap-2` adds 0.5rem between items. `flex-row` only sets the direction and does nothing without display: flex, and `d-flex` is Bootstrap, not Tailwind.",
  },
  {
    id: 63,
    type: "single",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "What does `md:flex` mean with Tailwind's default breakpoints?",
    options: [
      { id: "a", label: "flex only between the md and lg widths" },
      { id: "b", label: "flex from the md breakpoint (48rem) and wider" },
      { id: "c", label: "flex below the md breakpoint, block above it" },
      { id: "d", label: "flex once the parent container reaches md size" },
    ],
    correctId: "b",
    explanation:
      "Breakpoint variants are min-width queries, so `md:` applies from 48rem (768px) upward and keeps applying at lg and xl. Reacting to a parent's size is a container query, written `@container` on the parent and `@md:flex` on the child.",
  },
  {
    id: 64,
    type: "single",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "With the default spacing scale, which class adds 1rem (16px) of padding on the left and right only?",
    options: [
      { id: "a", label: "px-4" },
      { id: "b", label: "px-16" },
      { id: "c", label: "p-4" },
      { id: "d", label: "py-4" },
    ],
    correctId: "a",
    explanation:
      "Spacing steps are multiples of `--spacing` (0.25rem), so `4` means 1rem, and `px-` sets inline (left and right) padding. `px-16` is the classic mistake of reading the number as pixels; it's 4rem (64px).",
  },
  {
    id: 65,
    type: "single",
    topic: "tailwind",
    difficulty: "hard",
    prompt:
      "In a Tailwind v4 project with no `tailwind.config.js`, how do you add a brand color so `bg-brand` and `text-brand` work?",
    options: [
      { id: "a", label: "In CSS: `:root { --color-brand: #0a7; }`" },
      { id: "b", label: "In CSS: `@theme { --color-brand: #0a7; }`" },
      { id: "c", label: "In CSS: `@theme { --brand: #0a7; }`" },
      { id: "d", label: "Add theme.extend.colors in a new tailwind.config.js" },
    ],
    correctId: "b",
    explanation:
      "Variables in `@theme` define utilities, and the `--color-*` namespace is what color utilities read, so `--color-brand` creates `bg-brand`, `text-brand`, and the rest. A plain `:root` variable creates no utilities, `--brand` sits outside any namespace, and v4 only loads a JS config if you add `@config`.",
  },
  {
    id: 66,
    type: "multi",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "Which classes have a visible effect on a plain `<span>` that stays `display: inline`? (select all)",
    options: [
      { id: "a", label: "font-bold" },
      { id: "b", label: "text-blue-600" },
      { id: "c", label: "px-2" },
      { id: "d", label: "w-40" },
      { id: "e", label: "mt-4" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Text styles and horizontal padding work on inline boxes. Width and vertical margins are ignored on inline elements, a common reason an agent's `w-40` 'does nothing'; add `inline-block` or `block`.",
  },
  {
    id: 67,
    type: "multi",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "Which statements about the `hover:` variant are true in Tailwind v4? (select all)",
    options: [
      { id: "a", label: "`hover:` styles apply only on devices that can hover (e.g. with a mouse)" },
      { id: "b", label: "`group-hover:` is limited to hover-capable devices in the same way" },
      { id: "c", label: "Tapping on a touch-only phone still triggers `hover:` styles" },
      { id: "d", label: "`hover:` classes are generated only if listed in a safelist" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "v4 wraps `hover:` and `group-hover:` in `@media (hover: hover)`, so touch-only devices no longer get 'sticky' hover styles after a tap. Don't rely on hover for anything essential, and like any variant it is generated whenever the class appears in your source.",
  },
  {
    id: 68,
    type: "multi",
    topic: "tailwind",
    difficulty: "hard",
    prompt:
      "In this row, a long name pushes the timestamp out of the card. Which changes make the name end in an ellipsis while the timestamp stays whole on one line? (select all)\n\n```html\n<div class=\"flex items-center gap-2\">\n  <img class=\"size-8\" src=\"/a.png\" alt=\"\">\n  <div>\n    <p>{longName}</p>\n  </div>\n  <time>2m ago</time>\n</div>\n```",
    options: [
      { id: "a", label: "min-w-0 on the name's wrapper <div>" },
      { id: "b", label: "truncate on the <p>" },
      { id: "c", label: "shrink-0 on the <time>" },
      { id: "d", label: "overflow-hidden on the outer row" },
      { id: "e", label: "w-full on the <p>" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Flex items default to min-width: auto, so the wrapper refuses to shrink below the full name; `min-w-0` lets it shrink, `truncate` adds the ellipsis, and `shrink-0` stops '2m ago' from being squeezed onto two lines. overflow-hidden on the row just clips the timestamp off instead.",
  },
  {
    id: 69,
    type: "boolean",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "To hide a sidebar on phones and show it from the md breakpoint up, use `class=\"md:hidden block\"`.",
    correct: false,
    explanation:
      "That's backwards: unprefixed classes apply at every size and `md:` overrides from md upward, so it shows on phones and hides on desktop. The mobile-first version is `hidden md:block`.",
  },
  {
    id: 70,
    type: "boolean",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "In Tailwind v4, `focus-visible:ring` draws the same 3px focus ring it did in v3.",
    correct: false,
    explanation:
      "v4 changed the bare `ring` to 1px to match borders and outlines, so v3-era code (often what agents write) gets a much fainter focus indicator. Use `ring-3` to keep the old width.",
  },
  {
    id: 71,
    type: "boolean",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "Using `invisible` instead of `hidden` frees up the space the element took in the layout.",
    correct: false,
    explanation:
      "`invisible` is visibility: hidden, which hides the element but keeps its space, while `hidden` is display: none, which removes it from layout. Both hide it from screen readers; use `sr-only` to hide something only visually.",
  },
  {
    id: 72,
    type: "fill",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "A modal backdrop is `fixed`. Which single utility sets its top, right, bottom, and left to 0 so it covers the viewport?",
    accept: ["inset-0"],
    placeholder: "class name",
    explanation:
      "`inset-0` sets `inset: 0`, the shorthand for all four offsets. Without it you need `top-0 right-0 bottom-0 left-0`; `w-full h-full` alone sizes the box but leaves it wherever it would have started.",
  },
  {
    id: 73,
    type: "fill",
    topic: "tailwind",
    difficulty: "medium",
    prompt:
      "An icon button should be 44×44 CSS px, the comfortable touch-target size. With the default spacing scale and a 16px root, which `size-*` utility gives exactly that?",
    accept: ["size-11"],
    placeholder: "class name",
    explanation:
      "Each step is 0.25rem (4px), so 44 / 4 = 11 and `size-11` sets width and height to 2.75rem. WCAG 2.2 AA requires at least 24×24px (2.5.8), and 44px is the AAA and platform guideline for comfortable tapping.",
  },
  {
    id: 74,
    type: "fill",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "Complete the class so text is small only below the md breakpoint: `____:text-sm` (variant only).",
    accept: ["max-md"],
    placeholder: "variant",
    explanation:
      "v4's `max-md:` variant is `@media (width < 48rem)`, so it applies only below md. `md:` would do the opposite, applying from md upward.",
  },
  {
    id: 75,
    type: "order",
    topic: "tailwind",
    difficulty: "medium",
    prompt:
      "Tailwind v4 declares four cascade layers. Order them from the layer that loses conflicts to the one that wins:",
    items: [
      { id: "theme", label: "theme" },
      { id: "base", label: "base" },
      { id: "components", label: "components" },
      { id: "utilities", label: "utilities" },
    ],
    correctOrder: ["theme", "base", "components", "utilities"],
    explanation:
      "`@layer theme, base, components, utilities` means a utility class always beats a component class, whatever the specificity. That's why a `.card` rule in the components layer can be adjusted with `p-2` in markup, while unlayered CSS beats all four.",
  },
  {
    id: 76,
    type: "order",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "Order the default responsive variants from smallest breakpoint to largest:",
    items: [
      { id: "sm", label: "sm:" },
      { id: "md", label: "md:" },
      { id: "lg", label: "lg:" },
      { id: "xl", label: "xl:" },
      { id: "2xl", label: "2xl:" },
    ],
    correctOrder: ["sm", "md", "lg", "xl", "2xl"],
    explanation:
      "The defaults are sm 40rem (640px), md 48rem (768px), lg 64rem (1024px), xl 80rem (1280px), and 2xl 96rem (1536px). Each is a min-width, so there's no 'xs' variant: unprefixed classes are the smallest-screen styles.",
  },
  {
    id: 77,
    type: "snippet",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "Which markup centers its child both horizontally and vertically in a full-height box?",
    snippets: [
      {
        id: "a",
        code: `<div class="flex h-screen items-center justify-center">…</div>`,
      },
      {
        id: "b",
        code: `<div class="flex h-screen content-center">…</div>`,
      },
      {
        id: "c",
        code: `<div class="block h-screen text-center align-middle">…</div>`,
      },
    ],
    correctId: "a",
    explanation:
      "On a flex container, `justify-center` centers along the row and `items-center` across it. `content-center` only aligns wrapped lines, so it does nothing in a single-line row, and `align-middle` (vertical-align) doesn't affect block children.",
  },
  {
    id: 78,
    type: "snippet",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "Which snippet uses a slate-100 hover background in light mode and slate-800 in dark mode?",
    snippets: [
      { id: "a", code: `class="hover:bg-slate-100 dark:hover:bg-slate-800"` },
      { id: "b", code: `class="hover:bg-slate-100 hover:dark-bg-slate-800"` },
      { id: "c", code: `class="hover:bg-slate-100 dark:bg-slate-800:hover"` },
    ],
    correctId: "a",
    explanation:
      "Variants stack as prefixes in front of the utility, so `dark:hover:bg-slate-800` applies only when both conditions hold. `dark-bg-…` isn't a utility, and a `:hover` suffix isn't Tailwind syntax, so both generate nothing.",
  },
  {
    id: 79,
    type: "match",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "Match each utility to its CSS effect.",
    left: [
      { id: "m4", label: "m-4" },
      { id: "mt2", label: "mt-2" },
      { id: "rounded", label: "rounded-lg" },
      { id: "shadow", label: "shadow-md" },
    ],
    right: [
      { id: "r1", label: "margin on all sides" },
      { id: "r2", label: "margin-top" },
      { id: "r3", label: "border-radius" },
      { id: "r4", label: "box-shadow" },
    ],
    pairs: { m4: "r1", mt2: "r2", rounded: "r3", shadow: "r4" },
    explanation:
      "A bare prefix like `m-` sets all sides, and a side letter (`t`, `r`, `b`, `l`, or `x`/`y` for axes) narrows it. In v4 the shadow and radius scales shifted (v3 `shadow-sm` is now `shadow-xs`), so check names when porting v3 code.",
  },
  {
    id: 80,
    type: "match",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "Match each class to the job it does.",
    left: [
      { id: "sr", label: "sr-only" },
      { id: "truncate", label: "truncate" },
      { id: "relative", label: "relative" },
      { id: "z10", label: "z-10" },
    ],
    right: [
      { id: "r1", label: "give an icon-only button text for screen readers" },
      { id: "r2", label: "cut a long name to one line with an ellipsis" },
      { id: "r3", label: "anchor an absolutely positioned badge to its card" },
      { id: "r4", label: "lift an open dropdown above sibling content" },
    ],
    pairs: { sr: "r1", truncate: "r2", relative: "r3", z10: "r4" },
    explanation:
      "`relative` makes the element the containing block for `absolute` children, and `z-10` raises a positioned element in its stacking context. If a dropdown still hides behind content, a parent's own stacking context (e.g. from `transform`) is usually the cause.",
  },
  {
    id: 81,
    type: "hotspot",
    topic: "tailwind",
    difficulty: "medium",
    prompt:
      "An agent trained mostly on Tailwind v3 wrote this modal for a v4 project. The backdrop is solid black instead of a 50% dim. Click the line responsible.",
    code: `<div class="fixed inset-0 grid place-items-center">
  <div class="absolute inset-0 bg-black bg-opacity-50"></div>
  <div class="relative rounded-xl bg-white p-6 shadow-lg">
    <button class="rounded-md px-4 py-2">Close</button>
  </div>
</div>`,
    regions: [
      { id: "r1", label: "Line 1: outer wrapper", startLine: 1, endLine: 1 },
      { id: "r2", label: "Line 2: backdrop", startLine: 2, endLine: 2 },
      { id: "r3", label: "Line 3: panel", startLine: 3, endLine: 3 },
      { id: "r4", label: "Line 4: close button", startLine: 4, endLine: 4 },
    ],
    correctRegionId: "r2",
    explanation:
      "v4 removed `bg-opacity-*`, so it generates no CSS and `bg-black` stays fully opaque; use the opacity modifier `bg-black/50`. Every other class here is valid v4.",
  },
  {
    id: 82,
    type: "single",
    topic: "tailwind",
    difficulty: "hard",
    prompt:
      "A caller overrides this Button's padding, so the element ends up with class=\"px-4 px-2\". Which padding applies?\n\n```tsx\nfunction Button({ className = \"\" }) {\n  return <button className={`px-4 ${className}`}>Save</button>;\n}\n\n<Button className=\"px-2\" />\n```",
    options: [
      { id: "a", label: "px-2, because the later class in the attribute wins" },
      { id: "b", label: "px-4, because Tailwind's CSS lists px-4 after px-2" },
      { id: "c", label: "px-4, because the first class in the attribute wins" },
      { id: "d", label: "Neither; conflicting utilities cancel each other out" },
    ],
    correctId: "b",
    explanation:
      "Class order in the attribute never matters; both rules have equal specificity, so whichever comes later in the generated stylesheet wins, and Tailwind emits px-2 before px-4. Components that accept overrides should merge classes with tailwind-merge (often a `cn()` helper) so the caller's px-2 replaces px-4.",
  },
  {
    id: 83,
    type: "output",
    topic: "tailwind",
    difficulty: "easy",
    prompt: "With the default theme (`--spacing: 0.25rem`, 16px root), how many px wide is this element? (number only)",
    code: `<aside class="w-72">…</aside>`,
    accept: ["288", "288px"],
    explanation:
      "Width steps use the same spacing unit: 72 × 0.25rem = 18rem = 288px. Reading the number as pixels (72px) is the common slip when reviewing a layout.",
  },
  {
    id: 84,
    type: "output",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "How many px wide is the first child? Assume both labels fit easily. (number only)",
    code: `<div class="flex w-[424px]">
  <div class="flex-1">A</div>
  <div class="flex-1">Longer label</div>
  <div class="w-24 shrink-0">C</div>
</div>`,
    accept: ["164", "164px"],
    explanation:
      "`w-24` is 96px, leaving 328px, and `flex-1` (`flex: 1`, a basis of 0%) splits it equally, so each gets 164px whatever its text length. With `grow` instead, the basis is the content width, so 'Longer label' would end up wider.",
  },
  {
    id: 85,
    type: "single",
    topic: "tailwind",
    difficulty: "medium",
    prompt: "What does the `group` / `group-hover:` pattern do?",
    options: [
      { id: "a", label: "Styles a descendant when an ancestor marked group is hovered" },
      { id: "b", label: "Styles an element when a sibling marked group is hovered" },
      { id: "c", label: "Styles the group element when any child inside it is hovered" },
      { id: "d", label: "Hovers every element that shares the group class at once" },
    ],
    correctId: "a",
    explanation:
      "Put `group` on a parent such as a card, then `group-hover:` on children reacts to hovering anywhere on that parent. Reacting to a sibling is the `peer` / `peer-*` pattern, and styling a parent from its children uses `has-*` variants.",
  },
];
