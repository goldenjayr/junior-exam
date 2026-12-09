import type { QuizQuestion } from "../types.ts";

export const cssQuestions: QuizQuestion[] = [
  {
    id: 181,
    type: "single",
    topic: "css",
    difficulty: "easy",
    prompt:
      "One stylesheet contains `.btn { color: white; }` and, later in the same file, `button { color: black; }`. What color is the text of `<button class=\"btn\">`?",
    options: [
      { id: "b", label: "Black, because the later rule in the file wins" },
      { id: "a", label: "White, because the class selector is more specific" },
      { id: "c", label: "White, because the first matching rule wins" },
      { id: "d", label: "Black, because type selectors outrank classes" },
    ],
    correctId: "a",
    explanation:
      "The cascade compares specificity before source order, and a class (0,1,0) beats a type selector (0,0,1). 'Later wins' only breaks ties between selectors of equal specificity.",
  },
  {
    id: 182,
    type: "single",
    topic: "css",
    difficulty: "easy",
    prompt:
      "Body text is `color: #999` on a white background (about 2.8:1 contrast). Which change makes it pass WCAG AA for normal-size text?",
    options: [
      { id: "b", label: "Keep #999 and set font-weight: 700" },
      { id: "c", label: "Keep #999 and set font-size: 18px" },
      { id: "a", label: "Change the text color to #767676" },
      { id: "d", label: "Keep #999 and put it on #f5f5f5" },
    ],
    correctId: "a",
    explanation:
      "#767676 on white is about 4.5:1, the AA minimum for normal text. Bold or 18px text doesn't count as 'large' (that needs 24px regular or about 18.7px bold), and even large text needs 3:1, which #999 misses; a gray background lowers contrast further.",
  },
  {
    id: 183,
    type: "single",
    topic: "css",
    difficulty: "medium",
    prompt:
      "Two sibling `<p>` elements in normal block flow each have `margin: 24px 0`. How big is the vertical gap between them?",
    options: [
      { id: "a", label: "48px" },
      { id: "b", label: "24px" },
      { id: "c", label: "0px" },
      { id: "d", label: "12px" },
    ],
    correctId: "b",
    explanation:
      "Adjacent vertical margins in block flow collapse into one margin the size of the larger, so the gap is 24px, not 48px. Margins don't collapse between flex or grid items, which is why the same CSS can look different inside a flex column.",
  },
  {
    id: 184,
    type: "single",
    topic: "css",
    difficulty: "medium",
    prompt:
      "A product gallery needs cards at least 16rem wide, as many per row as fit, and the last row's cards must stay the same width as the others. Which approach fits?",
    options: [
      { id: "a", label: "Flexbox with flex-wrap: wrap and flex: 1 1 16rem" },
      { id: "b", label: "Grid with repeat(auto-fill, minmax(16rem, 1fr))" },
      { id: "c", label: "Inline-block cards with width: 25% each" },
      { id: "d", label: "Multi-column layout with columns: 16rem" },
    ],
    correctId: "b",
    explanation:
      "Grid sizes rows and columns together, so every card sits in an equal-width track, including on the last row. Wrapping flexbox is the tempting choice, but each flex line is sized on its own, so two cards left on the last row stretch to fill it.",
  },
  {
    id: 185,
    type: "single",
    topic: "css",
    difficulty: "hard",
    prompt: "Which selector has the highest specificity?",
    options: [
      { id: "a", label: ".nav .link.active" },
      { id: "b", label: "#nav a" },
      { id: "c", label: ":where(#nav) .link.active" },
      { id: "d", label: "body nav ul li a.link" },
    ],
    correctId: "b",
    explanation:
      "`#nav a` is (1,0,1), and one ID outranks any number of classes, so it beats `.nav .link.active` at (0,3,0) and the long chain at (0,1,5). `:where()` always contributes zero specificity, so the ID inside it doesn't count and option c is only (0,2,0).",
  },
  {
    id: 186,
    type: "multi",
    topic: "css",
    difficulty: "medium",
    prompt:
      "A user raises the browser's default font size in its settings (not page zoom). No ancestor element sets a px font size.\n\nWhich `font-size` values get bigger? (select all)",
    options: [
      { id: "a", label: "font-size: 1.125rem" },
      { id: "b", label: "font-size: 1.125em" },
      { id: "c", label: "font-size: 18px" },
      { id: "d", label: "font-size: 2vw" },
    ],
    correctIds: ["a", "b"],
    explanation:
      "rem is relative to the root font size and em to the parent's, and both trace back to the user's default, so they scale. A px size ignores that setting (only zoom enlarges it), and vw tracks the viewport width, not the user's preference.",
  },
  {
    id: 187,
    type: "multi",
    topic: "css",
    difficulty: "medium",
    prompt:
      "An element uses the default `box-sizing: content-box`.\n\nWhich values count toward its width measured from border edge to border edge? (select all)",
    options: [
      { id: "a", label: "width (the content box)" },
      { id: "b", label: "padding" },
      { id: "c", label: "border" },
      { id: "d", label: "margin" },
      { id: "e", label: "outline" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "The border box is content + padding + border. Margin is space outside the border that pushes neighbors away, and outline is drawn outside the border without taking any layout space.",
  },
  {
    id: 188,
    type: "multi",
    topic: "css",
    difficulty: "medium",
    prompt: "Which reliably center a fixed-width block-level box horizontally inside its parent? (select all)",
    options: [
      { id: "a", label: "margin-inline: auto on the box" },
      { id: "b", label: "text-align: center on the parent" },
      { id: "c", label: "display: flex; justify-content: center on the parent" },
      { id: "d", label: "position: absolute; left: 50% on the box" },
    ],
    correctIds: ["a", "c"],
    explanation:
      "Auto inline margins split the free space evenly, and a flex parent with justify-content: center centers its children. text-align centers inline content, not block boxes, and left: 50% alone puts the box's left edge at the center, so it needs translate: -50% as well.",
  },
  {
    id: 189,
    type: "boolean",
    topic: "css",
    difficulty: "easy",
    prompt:
      "Styling components with ID selectors makes them harder to override later, because a single ID outranks any number of class selectors.",
    correct: true,
    explanation:
      "Specificity is compared column by column, so (1,0,0) beats (0,10,0). That pushes later overrides toward more IDs or !important, which is why component styles stick to classes.",
  },
  {
    id: 190,
    type: "boolean",
    topic: "css",
    difficulty: "medium",
    prompt: "`position: absolute` elements are always positioned relative to the viewport.",
    correct: false,
    explanation:
      "An absolutely positioned element is offset from its containing block: the nearest ancestor that is positioned (not static) or has a transform, filter, or containment, otherwise the initial containing block. Viewport-relative positioning is what `position: fixed` does.",
  },
  {
    id: 191,
    type: "boolean",
    topic: "css",
    difficulty: "medium",
    prompt:
      "A card should switch to a horizontal layout when its own width passes 400px, whether it sits in a narrow sidebar or the wide main column. A viewport media query is the right tool.",
    correct: false,
    explanation:
      "Media queries only know the viewport, so the card would switch based on screen width even when its sidebar slot is narrow. A container query (`container-type: inline-size` on the parent, then `@container (min-width: 400px)`) reacts to the space the card actually has.",
  },
  {
    id: 192,
    type: "fill",
    topic: "css",
    difficulty: "easy",
    prompt:
      "A small text button is hard to tap. Which property enlarges its clickable area inside the border, so taps on the new space still hit the button?",
    accept: ["padding", "padding-block", "padding-inline"],
    placeholder: "property name",
    explanation:
      "Padding is part of the element's box, so clicks there reach the button. Margin adds space outside the border, and clicks on that space go to whatever is behind it.",
  },
  {
    id: 193,
    type: "fill",
    topic: "css",
    difficulty: "medium",
    prompt:
      "A card with `width: 100%; padding: 16px;` sticks out of its parent by 32px. Complete the fix: `box-sizing: ____;`",
    accept: ["border-box"],
    placeholder: "box-sizing value",
    explanation:
      "With the default content-box, width covers only the content, so padding is added on top (100% + 32px). `border-box` makes width include padding and border, so the card fits exactly.",
  },
  {
    id: 194,
    type: "fill",
    topic: "css",
    difficulty: "medium",
    prompt:
      "Designers disliked seeing focus rings after a mouse click, so an agent wrote `button:focus { outline: none; }`. Now keyboard users can't see focus either.\n\nThe goal: keyboard users see a ring, mouse clicks usually don't.\n\nWhich pseudo-class should the focus styles target? (include the colon)",
    accept: [":focus-visible", "focus-visible"],
    placeholder: "pseudo-class",
    explanation:
      "`:focus-visible` matches when the browser decides focus should be shown, as with keyboard navigation, but usually not after a mouse click. Removing the outline on `:focus` hides focus from keyboard users, which fails WCAG 2.4.7 (Focus Visible).",
  },
  {
    id: 195,
    type: "order",
    topic: "css",
    difficulty: "medium",
    prompt:
      "Several declarations set the same property on the same element. Order their sources from lowest to highest priority (no cascade layers involved):",
    items: [
      { id: "ua", label: "Browser (user-agent) default style" },
      { id: "author", label: "Normal rule in your stylesheet" },
      { id: "inline", label: "Normal declaration in a style=\"\" attribute" },
      { id: "important", label: "!important rule in your stylesheet" },
    ],
    correctOrder: ["ua", "author", "inline", "important"],
    explanation:
      "Author styles beat browser defaults, and an inline style attribute beats any normal selector-based rule. An `!important` rule in your stylesheet beats even a normal inline style, which is why `!important` is hard to override and should be rare.",
  },
  {
    id: 196,
    type: "order",
    topic: "css",
    difficulty: "easy",
    prompt: "Order these box-model layers from outermost to innermost:",
    items: [
      { id: "margin", label: "margin" },
      { id: "border", label: "border" },
      { id: "padding", label: "padding" },
      { id: "content", label: "content" },
    ],
    correctOrder: ["margin", "border", "padding", "content"],
    illustration: {
      kind: "svg",
      diagram: "box-model",
      alt: "Four nested layers numbered 1 (outermost) to 4 (innermost), names hidden",
      caption: "Which layer is which?",
      blankLabels: true,
    },
    explanation:
      "Margin is the space outside the border, padding is the space between the border and the content. A common mix-up is putting padding outside the border; padding takes the element's background, margin never does.",
  },
  {
    id: 197,
    type: "snippet",
    topic: "css",
    difficulty: "easy",
    prompt: "Which snippet selects every paragraph inside elements with class `card` (at any depth)?",
    snippets: [
      { id: "a", code: `card > p { color: navy; }` },
      { id: "b", code: `#card p { color: navy; }` },
      { id: "c", code: `.card p { color: navy; }` },
      { id: "d", code: `.card, p { color: navy; }` },
    ],
    correctId: "c",
    explanation:
      "The space is the descendant combinator, so `.card p` matches paragraphs at any depth inside a `.card`. A comma makes a list, so `.card, p` styles every card and every paragraph on the page; `card` without a dot is a type selector and `#card` is an ID.",
  },
  {
    id: 198,
    type: "snippet",
    topic: "css",
    difficulty: "hard",
    prompt:
      "Which snippet creates three equal columns that stay equal even when one cell contains a long, unbreakable URL?",
    snippets: [
      {
        id: "a",
        code: `.grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n}`,
      },
      {
        id: "b",
        code: `.grid {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}`,
      },
      {
        id: "c",
        code: `.grid {\n  columns: 3;\n}`,
      },
    ],
    correctId: "b",
    explanation:
      "A bare `1fr` track has a minimum of `auto`, so it can't shrink below its content and the URL's column grows wider than the others. `minmax(0, 1fr)` lets each track shrink to zero so all three stay equal; `columns: 3` is multi-column text flow, not a grid.",
  },
  {
    id: 199,
    type: "match",
    topic: "css",
    difficulty: "easy",
    prompt: "Match each property to what it controls.",
    left: [
      { id: "display", label: "display" },
      { id: "position", label: "position" },
      { id: "z", label: "z-index" },
      { id: "opacity", label: "opacity" },
    ],
    right: [
      { id: "r1", label: "layout mode (block, flex, grid, …)" },
      { id: "r2", label: "positioning scheme (static, relative, absolute, …)" },
      { id: "r3", label: "stacking order of positioned, flex, or grid items" },
      { id: "r4", label: "transparency of an element and its contents" },
    ],
    pairs: { display: "r1", position: "r2", z: "r3", opacity: "r4" },
    explanation:
      "display picks how the box lays out itself and its children, while position picks how it is offset. z-index only affects positioned elements and flex or grid items, which is why it seems to 'do nothing' on a plain static block.",
  },
  {
    id: 200,
    type: "match",
    topic: "css",
    difficulty: "medium",
    prompt: "Match each Flexbox property to its role.",
    left: [
      { id: "jc", label: "justify-content" },
      { id: "ai", label: "align-items" },
      { id: "dir", label: "flex-direction" },
      { id: "gap", label: "gap" },
    ],
    right: [
      { id: "r1", label: "distribution along the main axis" },
      { id: "r2", label: "alignment on the cross axis" },
      { id: "r3", label: "main axis direction (row/column)" },
      { id: "r4", label: "spacing between items" },
    ],
    pairs: { jc: "r1", ai: "r2", dir: "r3", gap: "r4" },
    explanation:
      "justify-content works along the main axis and align-items across it, so in a row justify is horizontal. Switching to `flex-direction: column` swaps which visual direction each one controls.",
  },
  {
    id: 201,
    type: "hotspot",
    topic: "css",
    difficulty: "medium",
    prompt: "Click the declaration that is invalid and will be ignored.",
    code: `.box {
  color: #333;
  margin: 1rem;
  display: center;
  padding: 8px;
}`,
    regions: [
      { id: "r1", label: "Line 2: color", startLine: 2, endLine: 2 },
      { id: "r2", label: "Line 3: margin", startLine: 3, endLine: 3 },
      { id: "r3", label: "Line 4: display", startLine: 4, endLine: 4 },
      { id: "r4", label: "Line 5: padding", startLine: 5, endLine: 5 },
    ],
    correctRegionId: "r3",
    explanation:
      "`center` is not a `display` value, so the browser drops that one declaration and keeps the rest of the rule. To center children, use `display: flex` or `grid` with alignment properties.",
  },
  {
    id: 202,
    type: "hotspot",
    topic: "css",
    difficulty: "hard",
    prompt:
      "A `.btn` inside `.toolbar` never turns navy on hover. Click the rule that overrides the hover style.",
    code: `/* Goal: background turns navy on hover */
.btn:hover {
  background: navy;
}
.toolbar .btn {
  background: blue;
  color: white;
}
.btn {
  padding: 8px 16px;
}`,
    regions: [
      { id: "r1", label: "Lines 2–4: .btn:hover", startLine: 2, endLine: 4 },
      { id: "r2", label: "Lines 5–8: .toolbar .btn", startLine: 5, endLine: 8 },
      { id: "r3", label: "Lines 9–11: .btn", startLine: 9, endLine: 11 },
    ],
    correctRegionId: "r2",
    explanation:
      "`.btn:hover` and `.toolbar .btn` both have specificity (0,2,0), so the later rule wins and its blue background overrides the hover. The plain `.btn` rule is (0,1,0) and doesn't set a background; fix it by moving the hover rule later or writing `.toolbar .btn:hover`.",
  },
  {
    id: 203,
    type: "output",
    topic: "css",
    difficulty: "easy",
    prompt: "What color is the paragraph text? Answer with the color keyword.",
    code: `p { color: red; }
p { color: blue; }`,
    accept: ["blue"],
    explanation:
      "Both rules have the same specificity, so the one that comes later in the stylesheet wins. Source order only decides ties; a more specific selector earlier in the file would still win.",
  },
  {
    id: 204,
    type: "output",
    topic: "css",
    difficulty: "medium",
    prompt: "With the default `box-sizing: content-box`, how wide in px is this box from border edge to border edge? (number only)",
    code: `.box {
  width: 100px;
  padding: 10px;
  border: 5px solid black;
}`,
    accept: ["130", "130px"],
    explanation:
      "100 content + 10 + 10 padding + 5 + 5 border = 130px. With `box-sizing: border-box` the same CSS would be exactly 100px wide.",
  },
  {
    id: 205,
    type: "single",
    topic: "css",
    difficulty: "hard",
    prompt:
      "What width does `.box` end up with?\n\n```css\n.box {\n  width: 200px;\n  --size: 20;\n  width: var(--size)px;\n}\n```",
    options: [
      { id: "b", label: "200px, because the invalid line is skipped" },
      { id: "c", label: "20px, because var() joins with the px after it" },
      { id: "a", label: "auto, because width falls back to its initial value" },
      { id: "d", label: "0px, because an unusable variable computes to 0" },
    ],
    correctId: "a",
    explanation:
      "A declaration containing var() is accepted at parse time, so it replaces the 200px; at computed time it becomes the two tokens `20 px`, which is invalid, and width falls back to its initial value, auto. Write `calc(var(--size) * 1px)` or store the unit in the variable instead.",
  },
];
