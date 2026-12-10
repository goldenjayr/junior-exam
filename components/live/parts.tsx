"use client";
import { useEffect, useState } from "react";
import GlossaryText from "@/components/glossary/GlossaryText";
import HotspotCode from "@/components/quiz/inputs/HotspotCode";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import { scenarios } from "@/lib/quiz/scenarios";
import type { Labeled } from "@/lib/quiz/types";
import type { Player, PublicQuestion, RoundResult } from "@/lib/live/game";

export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** What sits in front of each answer row: the shared letter, a step number, or nothing. */
export type Lead = "letters" | "numbers" | "none";

export function leadFor(type: PublicQuestion["type"]): Lead {
  if (type === "order") return "numbers";
  return type === "single" || type === "multi" || type === "boolean" || type === "snippet" ? "letters" : "none";
}

/** Snippet options, hotspot lines and program output are code, so they render as code. */
export function isCodeType(type: PublicQuestion["type"]): boolean {
  return type === "snippet" || type === "hotspot" || type === "output";
}

export const codeBlock = "overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-sm leading-relaxed text-slate-100";

/** The case-study brief and diagram that some questions need before the prompt. */
export function QuestionContext({ question, bleed = false }: { question: PublicQuestion; bleed?: boolean }) {
  const brief = question.scenario ? scenarios[question.scenario] : undefined;
  return (
    <>
      {brief && (
        <section aria-label="Case study" className="border-b border-border pb-4">
          <p className="text-xs font-semibold text-muted-fg">Case study</p>
          <h2 className="mt-0.5 font-bold">{brief.title}</h2>
          <p className="mt-1 max-w-[65ch] text-pretty text-sm leading-relaxed">
            <GlossaryText text={brief.body} />
          </p>
        </section>
      )}
      {question.illustration && <QuizIllustration illustration={question.illustration} bleed={bleed ? "page" : false} />}
    </>
  );
}

/** What the host screen shows while players answer, for each question type. */
export function HostAnswerArea({ question }: { question: PublicQuestion }) {
  switch (question.type) {
    case "hotspot":
      return (
        <div className="space-y-2">
          <HotspotCode code={question.code} regions={question.regions} value={null} onChange={() => {}} disabled />
          <p className="text-sm text-muted-fg">Players tap the line on their phone.</p>
        </div>
      );
    case "fill":
      return (
        <p className="rounded-xl border border-dashed border-border-strong p-6 text-center text-lg text-muted-fg">
          Players type their answer on their phone.
        </p>
      );
    case "output":
      return (
        <div className="space-y-2">
          <pre className={codeBlock}>{question.code}</pre>
          <p className="text-sm text-muted-fg">Players type what this prints.</p>
        </div>
      );
    case "order":
      return (
        <div className="space-y-2">
          <ul className="grid gap-2">
            {question.items.map((it) => (
              <li key={it.id} className="rounded-xl border border-border bg-card p-4 font-medium">
                <GlossaryText text={it.label} />
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-fg">Players drag these into the right order on their phone.</p>
        </div>
      );
    case "match":
      return (
        <div className="space-y-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {[question.left, question.right].map((col, c) => (
              <ul key={c} className="grid content-start gap-2">
                {col.map((it) => (
                  <li key={it.id} className="rounded-xl border border-border bg-card p-3 font-medium">
                    <GlossaryText text={it.label} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
          <p className="text-sm text-muted-fg">Players match each item on the left to one on the right.</p>
        </div>
      );
    default:
      return <OptionBoard options={question.options} code={isCodeType(question.type)} />;
  }
}

/** Seconds left until `deadline` (ms epoch), ticking four times a second. */
export function useSecondsLeft(deadline: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (deadline === null) return;
    // Tick right away so a new deadline never shows the previous question's stale clock.
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [deadline]);
  return deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function Countdown({ left: raw, total, large = false }: { left: number; total: number; large?: boolean }) {
  const left = Math.min(raw, total);
  // The last five seconds turn red so the room feels the clock without reading it.
  const urgent = left > 0 && left <= 5;
  return (
    <div className="flex items-center gap-3" role="timer" aria-live="off" aria-label={`${left} seconds left`}>
      <span
        className={`text-right font-mono font-semibold tabular-nums ${large ? "w-20 text-5xl" : "w-10 text-2xl"} ${
          urgent ? "text-red-700 dark:text-red-400" : ""
        }`}
      >
        {left}
      </span>
      <div className={`flex-1 overflow-hidden rounded-full bg-card-muted ${large ? "h-3" : "h-2"}`}>
        <div
          className={`h-full origin-left rounded-full transition-transform duration-300 ease-linear ${urgent ? "bg-red-600" : "bg-accent"}`}
          style={{ transform: `scaleX(${total ? left / total : 0})` }}
        />
      </div>
    </div>
  );
}

/** Letter badge: the shared key between the host screen and the phones. */
export function Letter({
  i,
  tone = "plain",
  lead = "letters",
}: {
  i: number;
  tone?: "plain" | "right" | "picked";
  lead?: Lead;
}) {
  if (lead === "none") return null;
  const cls =
    tone === "right"
      ? "bg-emerald-700 text-white"
      : tone === "picked"
        ? "bg-accent text-white"
        : "bg-foreground text-background";
  return (
    <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-lg font-mono text-sm font-bold ${cls}`}>
      {lead === "numbers" ? i + 1 : LETTERS[i]}
    </span>
  );
}

/** Read-only options for the host screen; on reveal shows vote bars and marks the right ones. */
export function OptionBoard({
  options,
  correctIds,
  counts,
  voters,
  stacked = false,
  emphasis = null,
  onHover,
  lead = "letters",
  code = false,
  markRight = true,
}: {
  options: Labeled[];
  correctIds?: string[];
  counts?: Record<string, number>;
  /** Players who answered; percentages are of them, so multi-select picks don't split the share. */
  voters?: number;
  /** One column, for narrow containers. */
  stacked?: boolean;
  /** When set, only these options stay bright (the rest fade). */
  emphasis?: string[] | null;
  onHover?: (id: string | null) => void;
  lead?: Lead;
  /** Labels are code (snippets, hotspot lines). */
  code?: boolean;
  /** Off when every row is part of the answer (order steps, match pairs): no green, no "Correct". */
  markRight?: boolean;
}) {
  const total = voters ?? 0;
  return (
    <ul className={`grid gap-3 ${stacked || code || options.length > 4 ? "" : "sm:grid-cols-2"}`}>
      {options.map((o, i) => {
        const right = markRight && correctIds?.includes(o.id);
        const dim = markRight && correctIds && !right;
        const n = counts?.[o.id] ?? 0;
        const share = total ? n / total : 0;
        return (
          <li
            key={o.id}
            onMouseEnter={onHover && (() => onHover(o.id))}
            onMouseLeave={onHover && (() => onHover(null))}
            className={`relative flex items-center gap-3 overflow-hidden rounded-xl border bg-card p-4 transition-opacity duration-150 ${
              right ? "border-emerald-700" : "border-border"
            } ${emphasis && !emphasis.includes(o.id) ? "opacity-35" : ""}`}
          >
            {counts && (
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-full origin-left transition-transform duration-500 ease-out ${
                  right ? "bg-emerald-600/15" : "bg-foreground/10"
                }`}
                style={{ transform: `scaleX(${share})` }}
              />
            )}
            {lead !== "none" && (
              <span className="relative">
                <Letter i={i} lead={lead} tone={right ? "right" : "plain"} />
              </span>
            )}
            {code ? (
              <pre
                className={`relative min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap font-mono text-sm leading-relaxed [overflow-wrap:anywhere] ${dim ? "text-muted-fg" : ""}`}
              >
                {o.label}
              </pre>
            ) : (
              <span className={`relative min-w-0 flex-1 text-pretty text-base font-medium [overflow-wrap:anywhere] ${dim ? "text-muted-fg" : ""}`}>
                <GlossaryText text={o.label} />
              </span>
            )}
            {right && <span className="relative text-sm font-semibold text-emerald-700 dark:text-emerald-400">Correct</span>}
            {counts && (
              <span className="relative text-right font-mono tabular-nums">
                <span className="text-base font-semibold">{n}</span>
                <span className="ml-1.5 text-sm text-muted-fg">{Math.round(share * 100)}%</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** What the host is pointing at on the reveal: an answer, or a player. */
export type Hover = { option: string } | { player: string } | null;

/**
 * Who got the question right and who missed it. With `picks`, every name carries the letters that
 * player chose, and hovering a name lights up their answer on the board (and the other way round).
 */
export function WhoAnswered({
  players,
  results,
  options,
  picks,
  said,
  lead = "letters",
  hover = null,
  pinned = null,
  onHover,
  onPin,
}: {
  players: Player[];
  results: Record<string, RoundResult>;
  options: Labeled[];
  picks?: Record<string, string[]>;
  /** A short note of each answer, shown on the chip when the answer has no letter. */
  said?: Record<string, string>;
  lead?: Lead;
  hover?: Hover;
  /** The name or answer clicked to stay lit. */
  pinned?: Hover;
  onHover?: (h: Hover) => void;
  onPin?: (h: Hover) => void;
}) {
  const letter = (id: string) => LETTERS[options.findIndex((o) => o.id === id)];
  const gained = (p: Player) => results[p.id]?.gained ?? 0;
  const answered = (p: Player) => !!results[p.id]?.answered;
  // Fastest right answer first; in Missed, wrong answers before no answer.
  const right = players.filter((p) => results[p.id]?.correct).sort((a, b) => gained(b) - gained(a));
  const missed = players
    .filter((p) => !results[p.id]?.correct)
    .sort((a, b) => Number(answered(b)) - Number(answered(a)));
  const lit = (p: Player) =>
    !hover || ("player" in hover ? hover.player === p.id : !!picks?.[p.id]?.includes(hover.option));

  const group = (title: string, list: Player[], tone: "right" | "missed") => (
    <div>
      <h3 className="flex items-baseline gap-2 text-sm font-semibold">
        <span className={tone === "right" ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400"}>
          {title}
        </span>
        <span className="font-mono text-muted-fg tabular-nums">{list.length}</span>
      </h3>
      {list.length ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {list.map((p) => {
            const chose = picks?.[p.id] ?? [];
            const tip = !answered(p)
              ? `${p.name}: no answer`
              : said?.[p.id]
                ? `${p.name}: ${said[p.id]}`
                : picks
                  ? `${p.name} picked ${chose.map(letter).join(", ")}`
                  : p.name;
            const letters = lead === "letters" && !!picks && answered(p);
            const note = !letters && answered(p) ? said?.[p.id] : undefined;
            const isPinned = !!pinned && "player" in pinned && pinned.player === p.id;
            const Tag = onPin ? "button" : "span";
            return (
              <li key={p.id} className="max-w-full">
                <Tag
                  {...(onPin && {
                    type: "button" as const,
                    "aria-pressed": isPinned,
                    onClick: () => onPin({ player: p.id }),
                  })}
                  title={tip}
                  onMouseEnter={onHover && (() => onHover({ player: p.id }))}
                  onMouseLeave={onHover && (() => onHover(null))}
                  className={`flex max-w-full items-center gap-1.5 rounded-lg border bg-card py-1 pl-2.5 text-sm font-medium transition-opacity duration-150 lg:text-base ${
                    letters ? "pr-1" : "pr-2.5"
                  } ${answered(p) ? "border-border" : "border-dashed border-border-strong text-muted-fg"} ${
                    lit(p) ? "" : "opacity-35"
                  } ${isPinned ? "ring-2 ring-foreground" : ""} ${
                    onPin ? "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" : ""
                  }`}
                >
                <span className="truncate">{p.name}</span>
                {!answered(p) && <span className="text-xs font-normal">no answer</span>}
                {note && <span className="max-w-[14ch] truncate font-mono text-xs font-normal text-muted-fg">{note}</span>}
                {letters &&
                  chose.map((id) => (
                    <span
                      key={id}
                      className="grid size-6 place-items-center rounded-md bg-foreground font-mono text-xs font-bold text-background"
                    >
                      {letter(id)}
                    </span>
                  ))}
                </Tag>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-fg">Nobody</p>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {group("Right", right, "right")}
      {group("Missed", missed, "missed")}
      {picks && right.length + missed.length > 0 && (
        <p className="text-xs text-muted-fg">Point at or tap a name to light up their answer; point at an answer to see who picked it.</p>
      )}
    </div>
  );
}

export function Leaderboard({
  players,
  gained,
  highlight,
  limit,
}: {
  players: Player[];
  gained?: Record<string, number>;
  highlight?: string;
  limit?: number;
}) {
  const shown = limit ? players.slice(0, limit) : players;
  return (
    <ol className="divide-y divide-border rounded-xl border border-border bg-card">
      {shown.map((p, i) => (
        <li
          key={p.id}
          className={`flex items-center gap-3 px-4 py-3 ${p.id === highlight ? "bg-card-muted" : ""}`}
        >
          <span className="w-6 text-right font-mono text-sm text-muted-fg tabular-nums">{i + 1}</span>
          <span className="flex-1 truncate font-medium">
            {p.name}
            {p.id === highlight && <span className="text-subtle"> (you)</span>}
          </span>
          {gained && (gained[p.id] ?? 0) > 0 && (
            <span className="font-mono text-sm text-emerald-700 tabular-nums dark:text-emerald-400">+{gained[p.id]}</span>
          )}
          <span className="w-16 text-right font-mono font-semibold tabular-nums">{p.score}</span>
        </li>
      ))}
    </ol>
  );
}

export const primaryBtn =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-foreground px-5 font-semibold text-background transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40";
export const secondaryBtn =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-card px-4 font-medium transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40";
