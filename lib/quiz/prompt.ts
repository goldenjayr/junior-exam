export type QuizPromptPart =
  | { type: "text"; text: string }
  | { type: "code"; lang?: string; code: string };

/** Split a quiz prompt into plain text and fenced ``` code blocks. */
export function parseQuizPrompt(prompt: string): QuizPromptPart[] {
  const parts: QuizPromptPart[] = [];
  const re = /```(\w*)\r?\n([\s\S]*?)```/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(prompt)) !== null) {
    if (match.index > last) {
      parts.push({ type: "text", text: prompt.slice(last, match.index) });
    }
    parts.push({
      type: "code",
      lang: match[1] || undefined,
      code: match[2].replace(/\r?\n$/, ""),
    });
    last = match.index + match[0].length;
  }
  if (last < prompt.length) {
    parts.push({ type: "text", text: prompt.slice(last) });
  }
  if (!parts.length) {
    parts.push({ type: "text", text: prompt });
  }
  return parts;
}

/**
 * Leading paragraphs are context (shown as body text, `- ` lines as a list);
 * the last paragraph is the question itself, shown as the heading.
 */
export function splitLead(text: string): { context: string[]; question: string } {
  const paras = text.trim().split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return { context: paras.slice(0, -1), question: paras.at(-1) ?? "" };
}

/** The last paragraph of a prompt: the question itself, without the scenario or code. */
export function questionLine(prompt: string): string {
  const texts = parseQuizPrompt(prompt).flatMap((part) => (part.type === "code" || !part.text.trim() ? [] : [part.text]));
  const last = texts.at(-1);
  return last ? splitLead(last).question : prompt;
}

/** A paragraph whose every line starts with "- " is a bullet list. */
export function bulletItems(paragraph: string): string[] | null {
  const lines = paragraph.split("\n").map((l) => l.trim());
  return lines.every((l) => l.startsWith("- ")) ? lines.map((l) => l.slice(2)) : null;
}
