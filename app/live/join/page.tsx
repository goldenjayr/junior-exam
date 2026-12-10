"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import QuizPrompt from "@/components/quiz/QuizPrompt";
import GlossaryText from "@/components/glossary/GlossaryText";
import {
  codeBlock,
  Countdown,
  isCodeType,
  LETTERS,
  leadFor,
  Letter,
  Leaderboard,
  primaryBtn,
  QuestionContext,
  useSecondsLeft,
} from "@/components/live/parts";
import FillInput from "@/components/quiz/inputs/FillInput";
import HotspotCode from "@/components/quiz/inputs/HotspotCode";
import MatchPairs from "@/components/quiz/inputs/MatchPairs";
import OrderList from "@/components/quiz/inputs/OrderList";
import OutputInput from "@/components/quiz/inputs/OutputInput";
import {
  cleanName,
  describeAnswer,
  isPin,
  NAME_MAX,
  pickedIds,
  ranked,
  type GameState,
  type PublicQuestion,
} from "@/lib/live/game";
import { questionLine } from "@/lib/quiz/prompt";
import { openChannel, type LiveChannel, type LiveMessage } from "@/lib/live/channel";
import type { AnswerValue } from "@/lib/quiz/types";
import { labelOf } from "@/lib/quiz/grade";

const JOIN_TIMEOUT_MS = 6000;
/** The host re-sends its state every 4 s; this much silence means it has gone. */
const HOST_SILENT_MS = 12000;
/** Prompts longer than this collapse to their final question line on the phone. */
const SHORT_PROMPT = 200;

/** Ticks every two seconds while `on`, for the host-silence check. */
function useNow(on: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(t);
  }, [on]);
  return now;
}

/** A stable id per game in this tab, so a refresh rejoins as the same player. */
function playerId(pin: string): string {
  const key = `live-player:${pin}`;
  const existing = sessionStorage.getItem(key);
  if (existing) return existing;
  const id = crypto.randomUUID();
  sessionStorage.setItem(key, id);
  return id;
}

function JoinGame() {
  const params = useSearchParams();
  const [pin, setPin] = useState(params.get("pin") ?? "");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"form" | "joining" | "in">("form");
  const [error, setError] = useState<string | null>(null);
  const [me, setMe] = useState("");
  const [state, setState] = useState<GameState | null>(null);
  const [picked, setPicked] = useState<{ index: number; value: AnswerValue } | null>(null);
  const [multi, setMulti] = useState<string[]>([]);
  // Typed, ordered, matched or line answers are drafted, then submitted.
  const [draft, setDraft] = useState<AnswerValue | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [lastSeen, setLastSeen] = useState(0);
  const [errorField, setErrorField] = useState<"pin" | "name" | null>(null);
  const channel = useRef<LiveChannel | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const askedIndex = useRef(-1);

  useEffect(
    () => () => {
      clearTimeout(timeout.current);
      channel.current?.close();
    },
    []
  );

  function leave(reason: string) {
    clearTimeout(timeout.current);
    channel.current?.close();
    channel.current = null;
    setStatus("form");
    setErrorField(null);
    setError(reason);
  }

  function joinAnother() {
    channel.current?.close();
    channel.current = null;
    askedIndex.current = -1;
    setState(null);
    setPicked(null);
    setPin("");
    setError(null);
    setStatus("form");
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    const cleanPin = pin.replace(/\D/g, "");
    const nick = cleanName(name);
    if (!isPin(cleanPin)) {
      setErrorField("pin");
      return setError("The PIN is the six digits on the host's screen.");
    }
    if (!nick) {
      setErrorField("name");
      return setError("Enter a nickname so the others know who you are.");
    }
    setErrorField(null);
    const id = playerId(cleanPin);
    setMe(id);
    setError(null);
    setStatus("joining");

    const onMessage = (msg: LiveMessage) => {
      if (msg.kind === "reject" && msg.to === id) return leave(msg.reason);
      if (msg.kind === "cancelled") return leave("The host cancelled the game.");
      if (msg.kind !== "state") return;
      if (!msg.state.players.some((p) => p.id === id)) return;
      clearTimeout(timeout.current);
      const s = msg.state;
      // The clock starts when the question reaches this phone, so clock skew between devices doesn't matter.
      if (s.phase === "question" && askedIndex.current !== s.index) {
        askedIndex.current = s.index;
        setDeadline(Date.now() + (s.msLeft ?? s.seconds * 1000));
        setMulti([]);
        setDraft(null);
      }
      setLastSeen(Date.now());
      setStatus("in");
      setState(s);
    };

    try {
      channel.current = await openChannel(cleanPin, onMessage);
    } catch (err) {
      console.error(err);
      return leave("Could not reach the game server. Check your connection and try again.");
    }
    channel.current.send({ kind: "join", from: id, name: nick });
    timeout.current = setTimeout(
      () => leave(`No game is waiting with PIN ${cleanPin}. Check the number on the host's screen.`),
      JOIN_TIMEOUT_MS
    );
  }

  function answer(value: AnswerValue) {
    if (state?.phase !== "question") return;
    setPicked({ index: state.index, value });
    channel.current?.send({ kind: "answer", from: me, index: state.index, value });
  }

  const left = useSecondsLeft(state?.phase === "question" ? deadline : null);

  // A started answer (typed text, an order, pairs, picked boxes) is sent in the last second rather than lost.
  // One second early because this phone's clock started a little after the host's.
  const pending =
    state?.phase === "question" && picked?.index !== state.index
      ? (draft ?? (multi.length ? ({ type: "multi", ids: multi } as const) : null))
      : null;
  const lastCall = left === 1 && !!pending && !(("text" in pending) && !pending.text.trim());
  useEffect(() => {
    if (!lastCall || !pending) return;
    const t = setTimeout(() => answer(pending), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once when the last second starts
  }, [lastCall]);
  const watching = status === "in" && state?.phase !== "podium";
  const now = useNow(watching);
  const hostGone = watching && lastSeen > 0 && now - lastSeen > HOST_SILENT_MS;

  if (status !== "in" || !state) {
    return (
      <form onSubmit={join} className="mx-auto mt-6 w-full max-w-sm space-y-5" noValidate>
        <h1 className="text-balance text-3xl font-bold">Join a live quiz</h1>
        <div>
          <label htmlFor="pin" className="block font-medium">
            Game PIN
          </label>
          <input
            id="pin"
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            aria-invalid={errorField === "pin" || undefined}
            className="mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-card px-3 font-mono text-2xl tracking-widest tabular-nums aria-invalid:border-red-600"
            aria-describedby={errorField === "pin" ? "pin-help join-error" : "pin-help"}
          />
          <p id="pin-help" className="mt-1 text-sm text-muted-fg">
            Six digits, shown on the host&apos;s screen.
          </p>
        </div>
        <div>
          <label htmlFor="name" className="block font-medium">
            Nickname
          </label>
          <input
            id="name"
            autoComplete="nickname"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus={isPin(pin)}
            aria-invalid={errorField === "name" || undefined}
            className="mt-2 min-h-12 w-full rounded-lg border border-border-strong bg-card px-3 text-lg aria-invalid:border-red-600"
            aria-describedby={errorField === "name" ? "name-help join-error" : "name-help"}
          />
          <p id="name-help" className="mt-1 text-sm text-muted-fg">
            Shown on the scoreboard. It only lasts for this game.
          </p>
        </div>
        {error && (
          <p id="join-error" role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <button type="submit" className={`${primaryBtn} w-full`} disabled={status === "joining"}>
          {status === "joining" ? "Joining…" : "Join game"}
        </button>
      </form>
    );
  }

  const myName = state.players.find((p) => p.id === me)?.name ?? "";
  const standings = ranked(state.players);
  const myRank = standings.findIndex((p) => p.id === me) + 1;
  const myScore = standings[myRank - 1]?.score ?? 0;

  return (
    <div className="mx-auto mt-2 w-full max-w-xl">
      <div className="flex items-center justify-between gap-3 border-b border-border pb-3 text-sm">
        <span className="truncate font-semibold">{myName}</span>
        <span className="font-mono tabular-nums text-muted-fg">
          <span className="font-semibold text-foreground">{myScore}</span> points
        </span>
      </div>

      {hostGone && (
        <p role="status" className="mt-4 rounded-lg border border-border-strong bg-card p-3 text-sm">
          Lost contact with the host. Keep this page open: if they come back, the game carries on here.
        </p>
      )}

      {state.phase === "lobby" && (
        <div className="mt-10 text-center" aria-live="polite">
          <p className="text-2xl font-bold">You&apos;re in</p>
          <p className="mt-2 text-muted-fg">Look for your name on the host&apos;s screen. The game starts soon.</p>
          <p className="mt-6 font-mono text-sm text-muted-fg tabular-nums">{state.players.length} joined</p>
          <p className="mx-auto mt-8 max-w-xs text-pretty text-sm text-muted-fg">
            {state.settings?.speedBonus === false
              ? "Every right answer scores 1,000 points."
              : "Right answers score up to 1,000 points. The faster you answer, the more you get."}
          </p>
          {state.settings && (
            <p className="mx-auto mt-3 max-w-xs text-pretty text-sm text-muted-fg">
              {state.settings.names === "picks"
                ? "After each question, the host's screen shows everyone's name with the answer they picked."
                : state.settings.names === "result"
                  ? "After each question, the host's screen shows who got it right and who missed it."
                  : "The host's screen won't show which answer you picked."}
            </p>
          )}
        </div>
      )}

      {state.phase === "question" && (
        <div className="space-y-5">
          <div className="sticky top-0 z-10 -mx-4 space-y-2 bg-background px-4 pt-3 pb-2 sm:-mx-6 sm:px-6">
            <p className="text-sm text-muted-fg">
              Question <span className="tabular-nums">{state.index + 1}</span> of{" "}
              <span className="tabular-nums">{state.total}</span>
            </p>
            <Countdown left={left} total={state.seconds} />
          </div>
          {state.question.prompt.length <= SHORT_PROMPT &&
          !state.question.prompt.includes("```") &&
          !state.question.scenario &&
          !state.question.illustration ? (
            <QuizPrompt prompt={state.question.prompt} />
          ) : (
            <div>
              <p className="text-pretty text-lg font-semibold">{questionLine(state.question.prompt)}</p>
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer py-1 text-muted-fg underline underline-offset-2">
                  Show the full question (also on the host&apos;s screen)
                </summary>
                <div className="mt-3 space-y-4">
                  <QuestionContext question={state.question} bleed />
                  <QuizPrompt prompt={state.question.prompt} />
                </div>
              </details>
            </div>
          )}
          {picked?.index === state.index ? (
            <p className="rounded-xl border border-border bg-card p-5 text-center font-semibold" aria-live="polite">
              Answer locked in. Waiting for the others…
            </p>
          ) : left === 0 ? (
            <p className="rounded-xl border border-border bg-card p-5 text-center font-semibold">Time&apos;s up</p>
          ) : "options" in state.question && state.question.type !== "hotspot" ? (
            <AnswerPad question={state.question} multi={multi} setMulti={setMulti} onAnswer={answer} />
          ) : (
            <DraftPad key={state.index} question={state.question} draft={draft} setDraft={setDraft} onAnswer={answer} />
          )}
        </div>
      )}

      {state.phase === "reveal" && (
        <Verdict
          state={state}
          me={me}
          rank={myRank}
          mine={picked?.index === state.index ? picked.value : null}
        />
      )}

      {state.phase === "podium" && (
        <div className="mt-8 space-y-6">
          <div className="text-center">
            <p className="text-sm text-muted-fg">Final place</p>
            <p className="font-mono text-6xl font-bold tabular-nums">
              {myRank}
              <span className="text-2xl text-muted-fg"> / {state.players.length}</span>
            </p>
            <p className="mt-2 font-mono tabular-nums">{myScore} points</p>
          </div>
          <Leaderboard players={state.players} highlight={me} />
          <button type="button" className={`${primaryBtn} w-full`} onClick={joinAnother}>
            Join another game
          </button>
        </div>
      )}
    </div>
  );
}

function AnswerPad({
  question,
  multi,
  setMulti,
  onAnswer,
}: {
  question: Extract<PublicQuestion, { options: unknown }>;
  multi: string[];
  setMulti: React.Dispatch<React.SetStateAction<string[]>>;
  onAnswer: (v: AnswerValue) => void;
}) {
  const isMulti = question.type === "multi";
  return (
    <div className="space-y-3">
      {isMulti && <p className="text-sm text-muted-fg">Pick every answer that applies, then submit.</p>}
      <ul className="grid gap-3">
        {question.options.map((o, i) => {
          const on = multi.includes(o.id);
          return (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={isMulti ? on : undefined}
                aria-label={`${LETTERS[i]}: ${o.label}`}
                onClick={() => {
                  if (isMulti) setMulti((cur) => (cur.includes(o.id) ? cur.filter((x) => x !== o.id) : [...cur, o.id]));
                  else if (question.type === "boolean") onAnswer({ type: "boolean", value: o.id === "true" });
                  else if (question.type === "snippet") onAnswer({ type: "snippet", id: o.id });
                  else onAnswer({ type: "single", id: o.id });
                }}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl border p-3 text-left font-medium transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.99] ${
                  on ? "border-accent bg-card-muted" : "border-border-strong bg-card"
                }`}
              >
                <Letter i={i} tone={on ? "picked" : "plain"} />
                {isCodeType(question.type) ? (
                  <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed">
                    {o.label}
                  </pre>
                ) : (
                  <span className="flex-1 text-pretty">
                    <GlossaryText text={o.label} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {isMulti && (
        <button
          type="button"
          className={`${primaryBtn} sticky bottom-4 w-full shadow-lg`}
          disabled={!multi.length}
          onClick={() => onAnswer({ type: "multi", ids: multi })}
        >
          Submit answer
        </button>
      )}
    </div>
  );
}

/** Answers that are built up before sending: a line, typed text, an order or a set of pairs. */
function DraftPad({
  question,
  draft,
  setDraft,
  onAnswer,
}: {
  question: PublicQuestion;
  draft: AnswerValue | null;
  setDraft: (v: AnswerValue | null) => void;
  onAnswer: (v: AnswerValue) => void;
}) {
  // An order question starts from the shuffled order the host sent, and can be sent as is.
  const value = draft ?? (question.type === "order" ? { type: "order" as const, order: question.items.map((i) => i.id) } : null);
  const ready =
    !!value &&
    (value.type === "fill" || value.type === "output"
      ? value.text.trim() !== ""
      : value.type === "match" && question.type === "match"
        ? Object.keys(value.pairs).length === question.left.length
        : true);
  const hint = {
    hotspot: "Tap the line, then submit.",
    order: "Drag or use the arrows to put these in order, then submit.",
    match: "Match every item on the left, then submit.",
  }[question.type as string];
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && value) onAnswer(value);
      }}
    >
      {hint && <p className="text-sm text-muted-fg">{hint}</p>}
      {question.type === "hotspot" && (
        <HotspotCode code={question.code} regions={question.regions} value={value} onChange={setDraft} />
      )}
      {question.type === "fill" && <FillInput value={value} onChange={setDraft} placeholder={question.placeholder} />}
      {question.type === "output" && <OutputInput code={question.code} value={value} onChange={setDraft} />}
      {question.type === "order" && (
        // correctOrder only seeds a shuffle when there is no value; there always is one here.
        <OrderList items={question.items} correctOrder={[]} value={value} onChange={setDraft} />
      )}
      {question.type === "match" && (
        <MatchPairs left={question.left} right={question.right} value={value} onChange={setDraft} />
      )}
      <button type="submit" className={`${primaryBtn} sticky bottom-4 w-full shadow-lg`} disabled={!ready}>
        Submit answer
      </button>
    </form>
  );
}

function Verdict({
  state,
  me,
  rank,
  mine,
}: {
  state: Extract<GameState, { phase: "reveal" }>;
  me: string;
  rank: number;
  mine: AnswerValue | null;
}) {
  const r = state.results[me];
  const title = !r || !r.answered ? "Out of time" : r.correct ? "Correct" : "Not quite";
  const q = state.question;
  const lead = leadFor(q.type);
  const right = state.rows.filter((row) => state.answerIds.includes(row.id));
  const ids = mine ? pickedIds(mine) : [];
  const mineText =
    mine && lead === "letters" && "options" in q
      ? q.options
          .filter((o) => ids.includes(o.id))
          .map((o) => `${LETTERS[q.options.indexOf(o)]}: ${isCodeType(q.type) ? o.label.split("\n")[0] : o.label}`)
          .join("; ")
      : mine?.type === "order" || mine?.type === "match"
        ? // A long chain reads badly; the right order or pairs are listed below anyway.
          `${right.filter((row, i) => (mine.type === "order" ? mine.order[i] === row.id : q.type === "match" && row.label === `${labelOf(q.left, row.id)} → ${labelOf(q.right, mine.pairs[row.id] ?? "")}`)).length} of ${right.length} ${mine.type === "order" ? "in the right place" : "pairs right"}`
        : mine
          ? describeAnswer(q, mine)
          : "";
  const rightTitle =
    q.type === "order" ? "Right order" : q.type === "match" ? "Right pairs" : right.length > 1 ? "Right answers" : "Right answer";
  return (
    <div className="mt-6 space-y-5" aria-live="polite">
      <div
        className={`animate-pop rounded-2xl p-6 text-center ${
          r?.correct ? "bg-emerald-700 text-white" : "border border-border bg-card"
        }`}
      >
        <p className="text-4xl font-bold">{title}</p>
        <p className="mt-2 font-mono text-lg tabular-nums">{r?.correct ? `+${r.gained} points` : "+0 points"}</p>
        {r?.answered && !r.correct && mineText && (
          <p className="mt-1 text-pretty text-sm text-muted-fg [overflow-wrap:anywhere]">
            {mine?.type === "order" || mine?.type === "match" ? "You got " : "You answered "}
            <GlossaryText text={mineText} />
          </p>
        )}
      </div>
      <p className="text-center text-muted-fg">
        You&apos;re <span className="font-semibold text-foreground">#{rank}</span> of {state.players.length}
      </p>
      {!r?.correct && right.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-fg">{rightTitle}</p>
          <ul className="mt-2 space-y-2 font-medium">
            {right.map((row) => {
              const i = state.rows.indexOf(row);
              return (
                <li key={row.id} className="flex items-start gap-3">
                  <Letter i={i} lead={lead} tone="right" />
                  {isCodeType(q.type) ? (
                    <pre className={`${codeBlock} min-w-0 flex-1 whitespace-pre-wrap p-3 text-xs`}>{row.label}</pre>
                  ) : (
                    <span className={`min-w-0 [overflow-wrap:anywhere] ${lead === "none" ? "" : "pt-1"}`}>
                      <GlossaryText text={row.label} />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {state.explanation && (
        <p className="text-pretty text-subtle">
          <GlossaryText text={state.explanation} />
        </p>
      )}
    </div>
  );
}

export default function LiveJoinPage() {
  return (
    <main className="flex-1 px-4 py-8 sm:px-6">
      <Suspense fallback={null}>
        <JoinGame />
      </Suspense>
    </main>
  );
}
