import type { QuizQuestion } from "../types.ts";

/** AI engineering: building features on top of LLMs (ids 403–412). */
export const aiQuestions: QuizQuestion[] = [
  {
    id: 403,
    type: "single",
    topic: "ai",
    difficulty: "easy",
    prompt: "What is an LLM's 'context window'?",
    options: [
      { id: "b", label: "The browser window the chat UI runs in" },
      { id: "c", label: "How long the model was trained" },
      { id: "a", label: "The maximum tokens (input + output) the model can consider in one request" },
      { id: "d", label: "A cache of every past conversation" },
    ],
    correctId: "a",
    explanation:
      "The model only 'knows' what is in the request. Anything not in the context — your docs, your schema, earlier chats — doesn't exist for it.",
  },
  {
    id: 404,
    type: "single",
    topic: "ai",
    difficulty: "medium",
    prompt:
      "A support bot must answer from your company's 2,000-page help center, which changes weekly. Best approach?",
    options: [
      { id: "c", label: "Paste all 2,000 pages into every prompt" },
      { id: "d", label: "Hope the base model already knows your help center" },
      { id: "b", label: "Fine-tune a model every week" },
      { id: "a", label: "RAG — retrieve the few relevant passages per question and put them in the prompt" },
    ],
    correctId: "a",
    explanation:
      "Retrieval keeps answers grounded and fresh without retraining. Fine-tuning teaches style/format, not fast-changing facts.",
  },
  {
    id: 405,
    type: "multi",
    topic: "ai",
    difficulty: "medium",
    prompt: "Which make a prompt for a production feature more reliable? (pick all)",
    options: [
      { id: "a", label: "Clear role, task, and success criteria" },
      { id: "b", label: "One or two examples of the exact output you want" },
      { id: "c", label: "A structured output format (e.g. JSON schema / tool call)" },
      { id: "d", label: "Writing EVERYTHING IN CAPS so the model pays attention" },
    ],
    correctIds: ["a", "b", "c"],
    explanation:
      "Specific instructions, examples, and enforced structure beat shouting. Structured output also makes the result safe to parse in code.",
  },
  {
    id: 406,
    type: "single",
    topic: "ai",
    difficulty: "medium",
    prompt: "What is 'tool use' (function calling)?",
    options: [
      { id: "a", label: "The model returns a structured request to call a function you define; your code runs it and returns the result" },
      { id: "b", label: "The model executes arbitrary code on your server by itself" },
      { id: "c", label: "A UI toolbar for prompts" },
      { id: "d", label: "Training the model on your codebase" },
    ],
    correctId: "a",
    explanation:
      "Your code stays in control: the model proposes a call, you validate and execute it. Agents are this loop repeated until the task is done.",
  },
  {
    id: 407,
    type: "boolean",
    topic: "ai",
    difficulty: "medium",
    prompt:
      "Text from a web page or user upload that the model reads can contain instructions that try to hijack it (prompt injection).",
    correct: true,
    explanation:
      "Treat retrieved content as data, not commands. Limit what tools can do, require confirmation for risky actions, and never give the model secrets it doesn't need.",
  },
  {
    id: 408,
    type: "single",
    topic: "ai",
    difficulty: "medium",
    prompt: "You changed a prompt and it 'seems better'. How do you actually know?",
    options: [
      { id: "b", label: "Try it once on your favorite example" },
      { id: "c", label: "Ask the model if it is better" },
      { id: "a", label: "Run an eval set — fixed inputs with expected outcomes — before and after, and compare scores" },
      { id: "d", label: "Ship and wait for complaints" },
    ],
    correctId: "a",
    explanation:
      "Evals are the unit tests of AI features. Even 20–50 representative cases catch regressions that vibes miss.",
  },
  {
    id: 409,
    type: "single",
    topic: "ai",
    difficulty: "hard",
    prompt: "An AI feature is too slow and expensive. Which change usually helps most first?",
    options: [
      { id: "c", label: "Always use the largest model available" },
      { id: "a", label: "Route easy requests to a smaller, faster model; cache repeated prompt prefixes; stream output" },
      { id: "d", label: "Add more retries" },
      { id: "b", label: "Increase max output tokens" },
    ],
    correctId: "a",
    explanation:
      "Match the model to the task, reuse stable prefixes (prompt caching), and stream so users see progress. Measure cost per request.",
  },
  {
    id: 410,
    type: "match",
    topic: "ai",
    difficulty: "medium",
    prompt: "Match each technique to the problem it solves.",
    left: [
      { id: "rag", label: "RAG" },
      { id: "schema", label: "Structured output" },
      { id: "evals", label: "Evals" },
      { id: "tools", label: "Tool use" },
    ],
    right: [
      { id: "facts", label: "Model doesn't know your private or fresh data" },
      { id: "parse", label: "Code can't reliably parse free-form text" },
      { id: "regress", label: "You can't tell if a change made it better or worse" },
      { id: "act", label: "Model needs to fetch data or take actions" },
    ],
    pairs: { rag: "facts", schema: "parse", evals: "regress", tools: "act" },
    explanation: "Name the failure first, then pick the technique. Most AI bugs map to one of these four.",
  },
  {
    id: 411,
    type: "boolean",
    topic: "ai",
    difficulty: "easy",
    prompt: "LLM output should be validated before you trust it in code (e.g. schema-checked, sanitized before rendering as HTML).",
    correct: true,
    explanation:
      "Model output is untrusted input. Validate shape, handle refusals/failures, and never inject it raw into HTML or SQL.",
  },
  {
    id: 412,
    type: "single",
    topic: "ai",
    difficulty: "medium",
    prompt: "When is fine-tuning a better fit than prompting + RAG?",
    options: [
      { id: "b", label: "When facts change weekly" },
      { id: "c", label: "Whenever you start a new project" },
      { id: "d", label: "To add a document the model hasn't seen" },
      { id: "a", label: "When you need a consistent style/format at scale and prompting has plateaued on a measured eval" },
    ],
    correctId: "a",
    explanation:
      "Start with prompting, add retrieval for knowledge, and reach for fine-tuning only with evals proving the simpler options plateaued.",
  },
];
