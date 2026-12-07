import type { QuizQuestion } from "../types.ts";

/** UI/UX judgment — what to ask for and what to reject when an agent builds UI (ids 393–402). */
export const uiuxQuestions: QuizQuestion[] = [
  {
    id: 393,
    type: "single",
    topic: "uiux",
    difficulty: "easy",
    prompt: "A settings page has six buttons, all styled as bright filled primaries. What's the core problem?",
    options: [
      { id: "b", label: "The buttons need more contrast against the page" },
      { id: "a", label: "No hierarchy: nothing signals which action matters most" },
      { id: "c", label: "Six buttons is over the five-per-screen limit" },
      { id: "d", label: "Filled buttons fail WCAG, so they should be outlined" },
    ],
    correctId: "a",
    illustration: {
      kind: "svg",
      diagram: "button-hierarchy",
      alt: "A settings panel where all six buttons are filled primary buttons",
      caption: "The settings page as built",
      blankFocus: true,
    },
    explanation:
      "Emphasis is relative: when every action is primary, none stands out, so give one primary action per view and make the rest secondary or ghost. More contrast would make all six shout louder, and there is no five-button rule or WCAG ban on filled buttons.",
  },
  {
    id: 394,
    type: "multi",
    topic: "uiux",
    difficulty: "medium",
    prompt:
      "An agent built a data-driven list screen that only renders the populated state. Which other states should you ask it to design? (select all)",
    options: [
      { id: "a", label: "Loading, while the data is being fetched" },
      { id: "b", label: "Empty, when the user has no items yet" },
      { id: "c", label: "Error, when the request fails" },
      { id: "d", label: "A 404 page, when the list has zero items" },
      { id: "e", label: "A modal confirming the data finished loading" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Agents build the happy path unless asked, so request loading, empty, and error states explicitly; empty and error screens are where trust is won or lost. A list with zero items is an empty state that should guide the next step, not a 404, and a 'data loaded' modal just blocks the user.",
  },
  {
    id: 395,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt:
      "An agent's PR uses padding of 13px, 18px, and 22px on three similar cards. What should your review ask for?",
    options: [
      { id: "c", label: "Nothing; a few pixels of difference is too small to notice" },
      { id: "d", label: "Swap padding for gap so spacing becomes automatic" },
      { id: "a", label: "Snap each value to the spacing scale via tokens" },
      { id: "b", label: "Convert the px values to rem and keep the numbers" },
    ],
    correctId: "a",
    illustration: {
      kind: "svg",
      diagram: "spacing-scale",
      alt: "Three similar cards whose padding is 13, 18 and 22 pixels, so their content edges do not line up",
      caption: "Three cards, three paddings",
      blankFocus: true,
    },
    explanation:
      "A spacing scale (e.g. 4/8/12/16/24) removes one-off decisions, so similar elements line up and the layout looks intentional; small mismatches are noticed as 'something feels off'. Converting to rem helps scaling but keeps the inconsistency, and gap only spaces siblings, it doesn't replace padding.",
  },
  {
    id: 396,
    type: "boolean",
    topic: "uiux",
    difficulty: "easy",
    prompt: "Placeholder text is an acceptable replacement for a visible form label.",
    correct: false,
    explanation:
      "The placeholder disappears as soon as the user types, so they lose the prompt mid-task, and it is often styled in a pale gray that fails contrast. Browsers may use it as a fallback accessible name, but WCAG still expects a visible label, so use a real <label>.",
  },
  {
    id: 397,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt:
      "Dark mode is added late, and an agent now has to edit 140 hard-coded hex values across components. What practice would have turned a clean dark mode into a change in one place?",
    options: [
      { id: "b", label: "Preprocessor color functions like darken()" },
      { id: "c", label: "A filter: invert(1) on the page in dark mode" },
      { id: "a", label: "Semantic tokens like --color-surface in components" },
      { id: "d", label: "Hue-named tokens like --blue-500 in components" },
    ],
    correctId: "a",
    explanation:
      "Semantic tokens name a role (surface, text-muted, accent), so a theme swaps the value behind the role in one place and components never change. Hue-named tokens are the tempting answer, but components using --blue-500 would still need editing because dark mode needs a different shade in that role.",
  },
  {
    id: 398,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "A 'Like' button waits 800ms for the server before turning red. How do you make it feel instant?",
    options: [
      { id: "b", label: "Show a spinner in the heart until the server confirms" },
      { id: "c", label: "Prefetch the like endpoint on hover to cut latency" },
      { id: "d", label: "Debounce clicks by 300ms to avoid double requests" },
      { id: "a", label: "Flip it at once; revert with a notice if it fails" },
    ],
    correctId: "a",
    explanation:
      "For low-risk actions that almost always succeed, an optimistic update shows the result immediately and reconciles later. A spinner is honest but still makes the user wait 800ms, and prefetching can't remove the round trip of the actual write.",
  },
  {
    id: 399,
    type: "multi",
    topic: "uiux",
    difficulty: "medium",
    prompt: "Which are accessibility checks you should run on any agent-built UI? (select all)",
    options: [
      { id: "a", label: "Everything works by keyboard alone, with a visible focus indicator" },
      { id: "b", label: "Body text has at least 4.5:1 contrast against its background" },
      { id: "c", label: "Icon-only buttons have an accessible name" },
      { id: "e", label: "Non-essential animation respects prefers-reduced-motion" },
      { id: "d", label: "Decorative images get descriptive alt text so nothing is skipped" },
      { id: "f", label: "Placeholder text can serve as the label if its contrast passes" },
    ],
    correctIds: ["a", "b", "c", "e"],
    explanation:
      "Keyboard access with visible focus, 4.5:1 body-text contrast (WCAG AA), named icon buttons, and reduced-motion support catch most real failures. Decorative images should have alt=\"\" so screen readers skip them, and a placeholder is not a label no matter its contrast.",
  },
  {
    id: 400,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "When does motion (animation) earn its place in a UI?",
    options: [
      { id: "c", label: "On page load, so first impressions feel polished" },
      { id: "a", label: "When it shows where something came from or what changed" },
      { id: "d", label: "Whenever it stays under 500ms, so it never feels slow" },
      { id: "b", label: "Never, since reduced-motion users make it a liability" },
    ],
    correctId: "a",
    explanation:
      "Purposeful motion explains cause, effect, and continuity, such as a panel sliding from the button that opened it. Entrance animations on load mostly delay content, and short duration alone doesn't make motion useful; reduced motion means toning it down, not banning it.",
  },
  {
    id: 401,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "A signup form shows every validation error the moment the page loads. What's the better pattern?",
    options: [
      { id: "b", label: "Validate on every keystroke from the first character" },
      { id: "c", label: "List all errors in a summary at the top on page load" },
      { id: "a", label: "Validate on blur or submit; show errors beside the field" },
      { id: "d", label: "Disable the submit button until every field is valid" },
    ],
    correctId: "a",
    explanation:
      "Don't flag errors before the user has had a chance to act: validate when they leave a field or submit, put the message next to the field, and keep their input. Keystroke validation shouts 'invalid email' after one letter, and a disabled submit button hides why nothing works.",
  },
  {
    id: 402,
    type: "order",
    topic: "uiux",
    difficulty: "medium",
    prompt: "Order a solid process for getting good UI out of an AI agent.",
    items: [
      { id: "goal", label: "State the user and the job the screen does" },
      { id: "refs", label: "Gather references and pick a direction" },
      { id: "tokens", label: "Set tokens and constraints (type, space, color)" },
      { id: "build", label: "Have the agent build all states" },
      { id: "review", label: "Review screenshots at mobile + desktop, light + dark" },
    ],
    correctOrder: ["goal", "refs", "tokens", "build", "review"],
    explanation:
      "Agents average toward generic UI when the brief is vague, so purpose, references, and constraints come before any building. Reviewing real screenshots comes last; reviewing only the code misses what users actually see.",
  },
];
