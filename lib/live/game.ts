import { gradeAnswer, labelOf, normalizeText } from "../quiz/grade.ts";
import type { AnswerValue, Labeled, QuizIllustration, QuizQuestion } from "../quiz/types.ts";

/**
 * Rules of a live team game (Kahoot-style). The host's browser is the referee: it holds the
 * answer keys, grades with the normal quiz grader and broadcasts results. Players only ever
 * receive `PublicQuestion`, so the answer is not on their device until the reveal.
 */

/** Every question type plays live. */
export type LiveQuestion = QuizQuestion;

type Region = { id: string; label: string; startLine: number; endLine: number };

/** A question as phones receive it: no answer key. Order items and match targets arrive pre-shuffled. */
export type PublicQuestion = { prompt: string; illustration?: QuizIllustration; scenario?: string } & (
  | { type: "single" | "multi" | "boolean"; options: Labeled[] }
  /** Option labels are the code snippets. */
  | { type: "snippet"; options: Labeled[] }
  /** Options are the clickable regions, labelled "Line 3: <code>". */
  | { type: "hotspot"; options: Labeled[]; code: string; regions: Region[] }
  | { type: "fill"; placeholder?: string }
  | { type: "output"; code: string }
  | { type: "order"; items: Labeled[] }
  | { type: "match"; left: Labeled[]; right: Labeled[] }
);

/** One line of the reveal board: an option, a typed answer, a step in the order, or a pair. */
export type RevealRow = { id: string; label: string; right: boolean; count: number };

export type Player = { id: string; name: string; score: number };

/** What one player got on the last question. */
export type RoundResult = { correct: boolean; gained: number; answered: boolean };

/** What the shared screen says about each player after a question. */
export type NameReveal = "off" | "result" | "picks";

/** Chosen by the host before the game; fixed once it starts. */
export type GameSettings = {
  names: NameReveal;
  /** Faster right answers score more (Kahoot's formula); off = a flat 1000. */
  speedBonus: boolean;
  /** Top 5 on the shared screen between questions. */
  leaderboard: boolean;
  /** Random question order and answer order. */
  shuffle: boolean;
};

export const DEFAULT_SETTINGS: GameSettings = { names: "result", speedBonus: true, leaderboard: true, shuffle: true };

/** Everything the host broadcasts. Players render straight from the latest one. */
export type GameState =
  | { phase: "lobby"; players: Player[]; settings?: GameSettings }
  | {
      phase: "question";
      players: Player[];
      index: number;
      total: number;
      question: PublicQuestion;
      seconds: number;
      /** Time left when this copy was sent, so a phone that joins or reloads mid-question gets the real clock. */
      msLeft?: number;
      answeredIds: string[];
    }
  | {
      phase: "reveal";
      players: Player[];
      index: number;
      total: number;
      question: PublicQuestion;
      rows: RevealRow[];
      /** Rows that make up the right answer, in display order. */
      answerIds: string[];
      /** Players who answered; bar percentages are of them. */
      voters: number;
      results: Record<string, RoundResult>;
      explanation?: string;
      /** Row ids each player chose; only sent when the host shows who picked what. */
      picks?: Record<string, string[]>;
      /** A short note of each player's answer ("useMemo", "3/4 in place"); same rule as picks. */
      said?: Record<string, string>;
    }
  | { phase: "podium"; players: Player[]; played: number; total: number };

export const MAX_POINTS = 1000;
export const NAME_MAX = 20;

const booleanOptions: Labeled[] = [
  { id: "true", label: "True" },
  { id: "false", label: "False" },
];

function regionLabel(code: string, r: Region): string {
  const lines = code.split("\n").slice(r.startLine - 1, r.endLine).map((l) => l.trim());
  const where = r.startLine === r.endLine ? `Line ${r.startLine}` : `Lines ${r.startLine}–${r.endLine}`;
  return `${where}: ${lines.join(" ")}`;
}

/** The question without its answer key. */
export function publicQuestion(q: LiveQuestion): PublicQuestion {
  const shared = { prompt: q.prompt, illustration: q.illustration, scenario: q.scenario };
  switch (q.type) {
    case "single":
    case "multi":
      return { ...shared, type: q.type, options: q.options };
    case "boolean":
      return { ...shared, type: "boolean", options: booleanOptions };
    case "snippet":
      return { ...shared, type: "snippet", options: q.snippets.map((s) => ({ id: s.id, label: s.code })) };
    case "hotspot":
      return {
        ...shared,
        type: "hotspot",
        code: q.code,
        // Authored region labels can name the bug ("empty catch"), so only line ranges go out.
        regions: q.regions.map((r) => ({ id: r.id, label: "", startLine: r.startLine, endLine: r.endLine })),
        options: q.regions.map((r) => ({ id: r.id, label: regionLabel(q.code, r) })),
      };
    case "fill":
      return { ...shared, type: "fill", placeholder: q.placeholder };
    case "output":
      return { ...shared, type: "output", code: q.code };
    case "order":
      return { ...shared, type: "order", items: q.items };
    case "match":
      return { ...shared, type: "match", left: q.left, right: q.right };
  }
}

/** Typing and arranging take longer than a tap, so those questions get more time than the host's setting. */
const TIME_FACTOR: Partial<Record<LiveQuestion["type"], number>> = { fill: 1.5, output: 1.5, order: 2, match: 2 };

export function secondsFor(q: LiveQuestion, seconds: number): number {
  return Math.round((seconds * (TIME_FACTOR[q.type] ?? 1)) / 5) * 5;
}

/** Ids of the options that are right, for types answered by picking options. */
export function correctIds(q: LiveQuestion): string[] {
  switch (q.type) {
    case "single":
    case "snippet":
      return [q.correctId];
    case "multi":
      return q.correctIds;
    case "boolean":
      return [String(q.correct)];
    case "hotspot":
      return [q.correctRegionId];
    default:
      return [];
  }
}

/** Option ids a player picked, for types answered by picking options. */
export function pickedIds(value: AnswerValue): string[] {
  switch (value.type) {
    case "single":
    case "snippet":
      return [value.id];
    case "multi":
      return value.ids;
    case "boolean":
      return [String(value.value)];
    case "hotspot":
      return [value.regionId];
    default:
      return [];
  }
}

const TEXT_MAX = 40;
/** Distinct wrong typed answers shown on the board; the rest share an "Other answers" row. */
const TEXT_ROWS = 4;
const clip = (t: string) => (t.length > TEXT_MAX ? `${t.slice(0, TEXT_MAX - 1)}…` : t);

export type Tally = {
  rows: RevealRow[];
  answerIds: string[];
  voters: number;
  picks: Record<string, string[]>;
  said: Record<string, string>;
};

/**
 * What the reveal board shows for one round. Choice types tally votes per option; typed answers
 * are grouped by their normalised text (every right spelling joins the model answer's row);
 * order and match count, per step or pair, how many players got that part right.
 */
export function tallyRound(q: LiveQuestion, pub: PublicQuestion, answers: Record<string, ReceivedAnswer>): Tally {
  const picks: Record<string, string[]> = {};
  const said: Record<string, string> = {};
  const given = Object.entries(answers).filter(([, a]) => a.value.type === q.type);
  const voters = Object.keys(answers).length;

  if ("options" in pub) {
    const right = correctIds(q);
    const rows = pub.options.map((o) => ({ id: o.id, label: o.label, right: right.includes(o.id), count: 0 }));
    for (const [pid, a] of given) {
      picks[pid] = pickedIds(a.value).filter((id) => rows.some((r) => r.id === id));
      for (const id of picks[pid]) rows.find((r) => r.id === id)!.count++;
      if (q.type === "hotspot") said[pid] = picks[pid].map((id) => rows.find((r) => r.id === id)!.label.split(":")[0]).join(", ");
    }
    return { rows, answerIds: right, voters, picks, said };
  }

  if (q.type === "fill" || q.type === "output") {
    const model = q.type === "fill" && q.numeric ? String(q.numeric.value) : q.accept[0];
    const rows: RevealRow[] = [{ id: "answer", label: clip(model), right: true, count: 0 }];
    for (const [pid, a] of given) {
      const text = a.value.type === "fill" || a.value.type === "output" ? a.value.text.trim() : "";
      said[pid] = clip(text || "(blank)");
      let row = gradeAnswer(q, a.value) ? rows[0] : rows.find((r) => r.id === `t:${normalizeText(text)}`);
      if (!row) rows.push((row = { id: `t:${normalizeText(text)}`, label: clip(text || "(blank)"), right: false, count: 0 }));
      row.count++;
      picks[pid] = [row.id];
    }
    const wrong = rows.slice(1).sort((x, y) => y.count - x.count);
    const rest = wrong.slice(TEXT_ROWS);
    const shown = [rows[0], ...wrong.slice(0, TEXT_ROWS)];
    if (rest.length) {
      const other = { id: "other", label: `${rest.length} other answers`, right: false, count: 0 };
      for (const r of rest) other.count += r.count;
      for (const pid of Object.keys(picks)) if (rest.some((r) => r.id === picks[pid][0])) picks[pid] = ["other"];
      shown.push(other);
    }
    return { rows: shown, answerIds: ["answer"], voters, picks, said };
  }

  if (q.type === "order") {
    const rows = q.correctOrder.map((id) => ({ id, label: labelOf(q.items, id), right: true, count: 0 }));
    for (const [pid, a] of given) {
      const order = a.value.type === "order" ? a.value.order : [];
      let k = 0;
      rows.forEach((r, i) => {
        if (order[i] === r.id) {
          r.count++;
          k++;
        }
      });
      said[pid] = `${k}/${rows.length} in place`;
    }
    return { rows, answerIds: rows.map((r) => r.id), voters, picks, said };
  }

  if (q.type === "match") {
    const rows = q.left.map((l) => ({
      id: l.id,
      label: `${l.label} → ${labelOf(q.right, q.pairs[l.id])}`,
      right: true,
      count: 0,
    }));
    for (const [pid, a] of given) {
      const pairs = a.value.type === "match" ? a.value.pairs : {};
      let k = 0;
      for (const r of rows) {
        if (pairs[r.id] !== q.pairs[r.id]) continue;
        r.count++;
        k++;
      }
      said[pid] = `${k}/${rows.length} matched`;
    }
    return { rows, answerIds: rows.map((r) => r.id), voters, picks, said };
  }

  return { rows: [], answerIds: [], voters, picks, said };
}

/** How a player's own answer reads back to them on the verdict. */
export function describeAnswer(pub: PublicQuestion, value: AnswerValue): string {
  switch (value.type) {
    case "fill":
    case "output":
      return value.text.trim() || "(blank)";
    case "order":
      return pub.type === "order" ? value.order.map((id) => labelOf(pub.items, id)).join(" → ") : "";
    case "match":
      return pub.type === "match"
        ? pub.left.map((l) => `${l.label} → ${value.pairs[l.id] ? labelOf(pub.right, value.pairs[l.id]) : "?"}`).join("; ")
        : "";
    default:
      return "options" in pub ? pickedIds(value).map((id) => labelOf(pub.options, id)).join("; ") : "";
  }
}

/**
 * Kahoot's classic speed scoring: a right answer earns 1000 × (1 − (time ÷ limit) ÷ 2), so a
 * last-second right answer still gets 500. Under half a second earns the full 1000. Wrong = 0.
 */
export function points(correct: boolean, elapsedMs: number, limitMs: number, speedBonus = true): number {
  if (!correct) return 0;
  if (!speedBonus) return MAX_POINTS;
  if (elapsedMs < 500) return MAX_POINTS;
  const fraction = Math.min(Math.max(elapsedMs / limitMs, 0), 1);
  return Math.round(MAX_POINTS * (1 - fraction / 2));
}

export type ReceivedAnswer = { value: AnswerValue; elapsedMs: number };

const TYPED_MAX = 500;
const strings = (xs: unknown): xs is string[] => Array.isArray(xs) && xs.every((x) => typeof x === "string");

/**
 * Answers come from any device that knows the PIN, so the host checks their shape before grading:
 * a malformed one would throw mid-reveal, and repeated multi-select ids would pass the set check.
 */
export function isAnswerValue(v: unknown): v is AnswerValue {
  if (!v || typeof v !== "object") return false;
  const a = v as Record<string, unknown>;
  switch (a.type) {
    case "single":
    case "snippet":
      return typeof a.id === "string";
    case "multi":
      return strings(a.ids) && new Set(a.ids).size === a.ids.length;
    case "boolean":
      return typeof a.value === "boolean";
    case "hotspot":
      return typeof a.regionId === "string";
    case "fill":
    case "output":
      return typeof a.text === "string" && a.text.length <= TYPED_MAX;
    case "order":
      return strings(a.order);
    case "match":
      return !!a.pairs && typeof a.pairs === "object" && strings(Object.values(a.pairs));
    default:
      return false;
  }
}

/**
 * Grade one round with the normal quiz grader, so multi-select, order and match are all-or-nothing.
 * ponytail: no partial credit; the reveal's "3/4 in place" shows how close someone was.
 */
export function scoreRound(
  q: LiveQuestion,
  players: Player[],
  answers: Record<string, ReceivedAnswer>,
  limitMs: number,
  speedBonus = true
): { players: Player[]; results: Record<string, RoundResult> } {
  const results: Record<string, RoundResult> = {};
  const next = players.map((p) => {
    const a = answers[p.id];
    if (!a) {
      results[p.id] = { correct: false, gained: 0, answered: false };
      return p;
    }
    const correct = gradeAnswer(q, a.value);
    const gained = points(correct, a.elapsedMs, limitMs, speedBonus);
    results[p.id] = { correct, gained, answered: true };
    return { ...p, score: p.score + gained };
  });
  return { players: next, results };
}

/** Highest score first; ties keep join order. */
export function ranked(players: Player[]): Player[] {
  return [...players].sort((a, b) => b.score - a.score);
}

export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
}

/** Why a join is refused, or null when it is fine. */
export function joinProblem(players: Player[], id: string, name: string): string | null {
  if (!name) return "Enter a nickname.";
  const taken = players.some((p) => p.id !== id && p.name.toLowerCase() === name.toLowerCase());
  return taken ? `“${name}” is taken in this game. Pick another nickname.` : null;
}

/** Six digits, never starting with 0 so it reads as a number. */
export function makePin(random: () => number = Math.random): string {
  return String(100000 + Math.floor(random() * 900000));
}

export function isPin(raw: string): boolean {
  return /^\d{6}$/.test(raw);
}
