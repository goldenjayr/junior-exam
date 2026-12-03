import type { AnswerValue, QuizQuestion } from "./types.ts";

export function normalizeText(s: string): string {
  return s.trim().replace(/\s+/g, " ").toLowerCase();
}

const scale: Record<string, number> = {
  k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9,
};

/** "~1,200 rps", "≈ 1.2k", "3.5M/day" → number; null if there is no leading number. */
export function parseNumber(text: string): number | null {
  const m = text
    .trim()
    .replace(/^[~≈]\s*/, "")
    .replace(/(\d)[,_\s](?=\d{3}\b)/g, "$1")
    .match(/^(-?\d+(?:\.\d+)?(?:e\d+)?)\s*([kmb](?![a-z])|thousand|million|billion)?/i);
  if (!m) return null;
  // ponytail: units after the number ("rps", "GB") are ignored; prompts name the unit to answer in.
  return Number(m[1]) * (m[2] ? scale[m[2].toLowerCase()] : 1);
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const sb = new Set(b);
  return a.every((x) => sb.has(x));
}

function withinTolerance(
  x: number | null,
  { value, tolerance }: { value: number; tolerance: number }
): boolean {
  return x !== null && Math.abs(x - value) <= tolerance * Math.abs(value);
}

export function gradeAnswer(
  q: QuizQuestion,
  answer: AnswerValue | null | undefined
): boolean {
  if (!answer || answer.type !== q.type) return false;

  switch (q.type) {
    case "single":
      return answer.type === "single" && answer.id === q.correctId;
    case "multi":
      return answer.type === "multi" && sameSet(answer.ids, q.correctIds);
    case "boolean":
      return answer.type === "boolean" && answer.value === q.correct;
    case "fill":
      return (
        answer.type === "fill" &&
        (q.numeric
          ? withinTolerance(parseNumber(answer.text), q.numeric)
          : q.accept.some((a) => normalizeText(a) === normalizeText(answer.text)))
      );
    case "order":
      return (
        answer.type === "order" &&
        answer.order.length === q.correctOrder.length &&
        answer.order.every((id, i) => id === q.correctOrder[i])
      );
    case "snippet":
      return answer.type === "snippet" && answer.id === q.correctId;
    case "match": {
      if (answer.type !== "match") return false;
      const keys = Object.keys(q.pairs);
      return (
        keys.length === Object.keys(answer.pairs).length &&
        keys.every((k) => answer.pairs[k] === q.pairs[k])
      );
    }
    case "hotspot":
      return (
        answer.type === "hotspot" && answer.regionId === q.correctRegionId
      );
    case "output":
      return (
        answer.type === "output" &&
        q.accept.some((a) => normalizeText(a) === normalizeText(answer.text))
      );
    default:
      return false;
  }
}

function labelOf(list: { id: string; label: string }[], id: string): string {
  return list.find((x) => x.id === id)?.label ?? id;
}

/** Human-readable answer for the examiner email: labels, not option ids. */
export function summarizeAnswer(
  q: QuizQuestion,
  answer: AnswerValue | null | undefined
): string {
  if (!answer) return "(no answer)";
  switch (answer.type) {
    case "single":
      return q.type === "single" ? labelOf(q.options, answer.id) : answer.id;
    case "snippet": {
      if (q.type !== "snippet") return answer.id;
      const code = q.snippets.find((s) => s.id === answer.id)?.code;
      return code ? code.trim().replace(/\s+/g, " ").slice(0, 200) : answer.id;
    }
    case "multi":
      return answer.ids
        .map((id) => (q.type === "multi" ? labelOf(q.options, id) : id))
        .join(", ");
    case "boolean":
      return answer.value ? "true" : "false";
    case "fill":
    case "output":
      return answer.text;
    case "order":
      return answer.order
        .map((id) => (q.type === "order" ? labelOf(q.items, id) : id))
        .join(" → ");
    case "match":
      return Object.entries(answer.pairs)
        .map(([l, r]) =>
          q.type === "match"
            ? `${labelOf(q.left, l)} → ${labelOf(q.right, r)}`
            : `${l}→${r}`
        )
        .join(", ");
    case "hotspot":
      return q.type === "hotspot"
        ? labelOf(q.regions, answer.regionId)
        : answer.regionId;
  }
}
