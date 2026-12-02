import type { QuizQuestion } from "../types.ts";

/** UI/UX judgment — what to ask for and what to reject when an agent builds UI (ids 393–402). */
export const uiuxQuestions: QuizQuestion[] = [
  {
    id: 393,
    type: "single",
    topic: "uiux",
    difficulty: "easy",
    prompt: "A settings page has six buttons all styled as bright filled primaries. What's the core problem?",
    options: [
      { id: "b", label: "Not enough colors" },
      { id: "a", label: "No visual hierarchy — users can't tell which action matters most" },
      { id: "c", label: "Buttons should never be filled" },
      { id: "d", label: "There should be more buttons" },
    ],
    correctId: "a",
    explanation:
      "Emphasis is relative. One primary action per view; the rest secondary or ghost. If everything shouts, nothing is heard.",
  },
  {
    id: 394,
    type: "multi",
    topic: "uiux",
    difficulty: "medium",
    prompt: "Which states should a data-driven list screen design for? (pick all)",
    options: [
      { id: "a", label: "Loading" },
      { id: "b", label: "Empty (no data yet)" },
      { id: "c", label: "Error" },
      { id: "d", label: "Populated / ideal" },
    ],
    correctIds: ["a", "b", "c", "d"],
    explanation:
      "Agents happily build only the happy path. Ask for all four states explicitly — empty and error screens are where trust is won or lost.",
  },
  {
    id: 395,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "Why use a spacing scale (e.g. 4/8/12/16/24/32) instead of arbitrary pixel values?",
    options: [
      { id: "c", label: "It makes the CSS file larger" },
      { id: "d", label: "Browsers render multiples of 4 faster" },
      { id: "a", label: "Consistent rhythm; fewer one-off decisions; layouts feel intentional" },
      { id: "b", label: "It is required by HTML" },
    ],
    correctId: "a",
    explanation:
      "Scales (spacing, type, radius) are constraints that make many small decisions for you — and give agents a vocabulary to stay consistent.",
  },
  {
    id: 396,
    type: "boolean",
    topic: "uiux",
    difficulty: "easy",
    prompt: "Placeholder text is an acceptable replacement for a visible form label.",
    correct: false,
    explanation:
      "Placeholders disappear when typing, often fail contrast, and are not reliably announced. Use a real <label>.",
  },
  {
    id: 397,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "What are design tokens?",
    options: [
      { id: "a", label: "Named values (color, space, radius, type) that UI code references instead of raw values" },
      { id: "b", label: "Auth tokens for designers" },
      { id: "c", label: "Figma plugin licenses" },
      { id: "d", label: "Random IDs on DOM nodes" },
    ],
    correctId: "a",
    explanation:
      "Tokens like --color-accent or space-4 let you change the theme in one place (light/dark, brand) and keep agent-generated UI on-system.",
  },
  {
    id: 398,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "A 'Like' button waits 800ms for the server before turning red. How do you make it feel instant?",
    options: [
      { id: "b", label: "Add a spinner over the heart" },
      { id: "c", label: "Disable the button for 2 seconds" },
      { id: "d", label: "Show a full-page loading overlay" },
      { id: "a", label: "Optimistic update: flip immediately, roll back with a message if the request fails" },
    ],
    correctId: "a",
    explanation:
      "For low-risk, likely-to-succeed actions, update the UI first and reconcile later. Perceived performance often matters more than raw latency.",
  },
  {
    id: 399,
    type: "multi",
    topic: "uiux",
    difficulty: "medium",
    prompt: "Which are accessibility basics you should check in any agent-built UI? (pick all)",
    options: [
      { id: "a", label: "Everything works with keyboard only, with a visible focus ring" },
      { id: "b", label: "Text meets contrast (≈4.5:1 for body text)" },
      { id: "c", label: "Icon-only buttons have an accessible name" },
      { id: "d", label: "All animations run regardless of prefers-reduced-motion" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Keyboard, contrast, and names catch most real-world failures. Motion should respect prefers-reduced-motion, not ignore it.",
  },
  {
    id: 400,
    type: "single",
    topic: "uiux",
    difficulty: "medium",
    prompt: "When does motion (animation) earn its place in a UI?",
    options: [
      { id: "c", label: "On every element, so the page feels alive" },
      { id: "a", label: "When it explains a change — where something came from, went, or what caused it" },
      { id: "d", label: "Only on the logo" },
      { id: "b", label: "Never; motion is always decoration" },
    ],
    correctId: "a",
    explanation:
      "Purposeful motion shows cause and effect and continuity. Fading in every element is noise and slows the user down.",
  },
  {
    id: 401,
    type: "single",
    topic: "uiux",
    difficulty: "hard",
    prompt: "A signup form shows all validation errors the moment the page loads. Better pattern?",
    options: [
      { id: "a", label: "Validate a field on blur / on submit, show the message next to the field, and keep the user's input" },
      { id: "b", label: "Show one alert() with every error" },
      { id: "c", label: "Clear the whole form when any field is invalid" },
      { id: "d", label: "Hide errors and silently fail" },
    ],
    correctId: "a",
    explanation:
      "Don't punish users before they act. Errors belong next to the field, in plain language, with their input preserved.",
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
      { id: "tokens", label: "Fix tokens/constraints (type, space, color)" },
      { id: "build", label: "Have the agent build all states" },
      { id: "review", label: "Review screenshots at mobile + desktop, light + dark" },
    ],
    correctOrder: ["goal", "refs", "tokens", "build", "review"],
    explanation:
      "Agents average toward generic UI when the brief is vague. Purpose, references, and constraints first; looking at the real result last.",
  },
];
