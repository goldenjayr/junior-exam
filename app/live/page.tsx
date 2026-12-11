"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import QuizPrompt from "@/components/quiz/QuizPrompt";
import GlossaryText from "@/components/glossary/GlossaryText";
import {
  codeBlock,
  Countdown,
  HostAnswerArea,
  isCodeType,
  leadFor,
  Leaderboard,
  OptionBoard,
  QuestionContext,
  WhoAnswered,
  primaryBtn,
  secondaryBtn,
  useSecondsLeft,
  type Hover,
} from "@/components/live/parts";
import { getQuizById } from "@/lib/quiz/index";
import { questionLine } from "@/lib/quiz/prompt";
import { presetCategories, quizPresets, type PresetCategory } from "@/lib/quiz/presets";
import { shuffleArray, shuffleOrderIds } from "@/lib/shuffle";
import {
  cleanName,
  DEFAULT_SETTINGS,
  isAnswerValue,
  joinProblem,
  makePin,
  publicQuestion,
  ranked,
  scoreRound,
  secondsFor,
  tallyRound,
  type GameSettings,
  type GameState,
  type LiveQuestion,
  type NameReveal,
  type ReceivedAnswer,
} from "@/lib/live/game";
import { openChannel, realtimeConfigured, type LiveChannel, type LiveMessage } from "@/lib/live/channel";

/** Presets with enough questions for a live round. */
const livePresets = quizPresets
  .map((p) => ({ ...p, live: p.ids.map(getQuizById).filter((q): q is LiveQuestion => !!q) }))
  .filter((p) => p.live.length >= 3);

const COUNTS = [5, 10, 15];
const HEARTBEAT_MS = 4000;
const SECONDS = [10, 20, 30, 60];

/** Display order for one game. Order items and match targets are always mixed, or the answer would show. */
function prepare(q: LiveQuestion, shuffle: boolean): LiveQuestion {
  switch (q.type) {
    case "single":
    case "multi":
      return shuffle ? { ...q, options: shuffleArray(q.options) } : q;
    case "snippet":
      return shuffle ? { ...q, snippets: shuffleArray(q.snippets) } : q;
    case "order": {
      const ids = shuffleOrderIds(q.items.map((i) => i.id), q.correctOrder);
      return { ...q, items: ids.map((id) => q.items.find((i) => i.id === id)!) };
    }
    case "match":
      return { ...q, right: shuffleArray(q.right) };
    default:
      return q;
  }
}

/** Sends the state, with the time left on an open question so late phones get the real clock. */
function broadcast(channel: LiveChannel | null, s: GameState, startedAt: number) {
  const state = s.phase === "question" ? { ...s, msLeft: startedAt + s.seconds * 1000 - Date.now() } : s;
  channel?.send({ kind: "state", state });
}

/** One line under the reveal heading, for boards that aren't plain vote counts. */
const BOARD_CAPTION: Partial<Record<LiveQuestion["type"], string>> = {
  order: "The right order. Bars show how many people put each step in its place.",
  match: "The right pairs. Bars show how many people matched each one.",
  fill: "What people typed. Every accepted spelling counts toward the first row.",
  output: "What people typed. Every accepted spelling counts toward the first row.",
  hotspot: "Bars show how many people tapped each line.",
};

const NAME_CHOICES: { value: NameReveal; title: string; body: string }[] = [
  { value: "off", title: "Vote counts only", body: "How many picked each answer, without linking answers to names." },
  { value: "result", title: "Who got it right", body: "Every name, sorted into Right and Missed, for everyone watching to see." },
  {
    value: "picks",
    title: "Who picked what",
    body: "Each name also shows what they answered. Point at or tap a name to light up their answer.",
  },
];

/** One line for the lobby, so the host can check the rules before starting. */
function settingsSummary(s: GameSettings): string {
  return [
    { off: "Names hidden", result: "Shows who got it right", picks: "Shows who picked what" }[s.names],
    s.speedBonus ? "speed bonus on" : "every right answer scores 1,000",
    s.leaderboard ? "top 5 after each question" : "scores hidden until the end",
    s.shuffle ? "shuffled" : "in set order",
  ].join(" · ");
}

export default function LiveHostPage() {
  const [presetName, setPresetName] = useState(livePresets[0]?.name ?? "");
  const [count, setCount] = useState(10);
  const [seconds, setSeconds] = useState(20);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [hover, setHover] = useState<Hover>(null);
  // A clicked name or answer stays lit until clicked again, for touch screens and keyboards.
  const [pinned, setPinned] = useState<Hover>(null);
  const lit = hover ?? pinned;
  const [pin, setPin] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<GameState>({ phase: "lobby", players: [] });
  const [deadline, setDeadline] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const channel = useRef<LiveChannel | null>(null);
  const stateRef = useRef(state);
  const questions = useRef<LiveQuestion[]>([]);
  const answers = useRef<Record<string, ReceivedAnswer>>({});
  const startedAt = useRef(0);
  // Every state change goes out to the players.
  useEffect(() => {
    stateRef.current = state;
    broadcast(channel.current, state, startedAt.current);
  }, [state]);

  useEffect(() => () => channel.current?.close(), []);

  // Heartbeat: phones treat silence as "host left", and late joiners catch up.
  const inGame = pin !== null && state.phase !== "podium";
  useEffect(() => {
    if (!inGame) return;
    const t = setInterval(() => broadcast(channel.current, stateRef.current, startedAt.current), HEARTBEAT_MS);
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(t);
      window.removeEventListener("beforeunload", warn);
    };
  }, [inGame]);

  function endQuestion() {
    const s = stateRef.current;
    if (s.phase !== "question") return;
    const q = questions.current[s.index];
    const scored = scoreRound(q, s.players, answers.current, s.seconds * 1000, settings.speedBonus);
    const t = tallyRound(q, s.question, answers.current);
    setDeadline(null);
    setState({
      phase: "reveal",
      players: scored.players,
      index: s.index,
      total: s.total,
      question: s.question,
      rows: t.rows,
      answerIds: t.answerIds,
      voters: t.voters,
      results: scored.results,
      explanation: q.explanation,
      ...(settings.names === "picks" && { picks: t.picks, said: t.said }),
    });
  }

  function askQuestion(index: number) {
    const q = questions.current[index];
    answers.current = {};
    setHover(null);
    setPinned(null);
    startedAt.current = Date.now();
    const limit = secondsFor(q, seconds);
    setDeadline(startedAt.current + limit * 1000);
    setState((s) => ({
      phase: "question",
      players: s.players,
      index,
      total: questions.current.length,
      question: publicQuestion(q),
      seconds: limit,
      answeredIds: [],
    }));
  }

  // Time's up.
  const left = useSecondsLeft(deadline);
  const timedOut = state.phase === "question" && deadline !== null && left === 0;
  useEffect(() => {
    if (!timedOut) return;
    const t = setTimeout(endQuestion, 0);
    return () => clearTimeout(t);
  }, [timedOut]);

  function onMessage(msg: LiveMessage) {
    const s = stateRef.current;
    if (msg.kind === "hello") {
      broadcast(channel.current, s, startedAt.current);
    } else if (msg.kind === "join") {
      const name = cleanName(msg.name);
      const problem = joinProblem(s.players, msg.from, name);
      if (problem) return channel.current?.send({ kind: "reject", to: msg.from, reason: problem });
      const known = s.players.some((p) => p.id === msg.from);
      setState({
        ...s,
        players: known
          ? s.players.map((p) => (p.id === msg.from ? { ...p, name } : p))
          : [...s.players, { id: msg.from, name, score: 0 }],
      });
    } else if (msg.kind === "answer") {
      if (s.phase !== "question" || msg.index !== s.index || answers.current[msg.from]) return;
      if (!s.players.some((p) => p.id === msg.from) || !isAnswerValue(msg.value)) return;
      answers.current[msg.from] = { value: msg.value, elapsedMs: Date.now() - startedAt.current };
      const answeredIds = [...s.answeredIds, msg.from];
      const next = { ...s, answeredIds };
      stateRef.current = next;
      if (answeredIds.length >= s.players.length) endQuestion();
      else setState(next);
    }
  }

  const presetSize = livePresets.find((p) => p.name === presetName)?.live.length ?? 0;
  const countOptions = [...COUNTS.filter((n) => n < presetSize), presetSize];
  const chosenCount = Math.min(count, presetSize);

  async function createGame(e: React.FormEvent) {
    e.preventDefault();
    const preset = livePresets.find((p) => p.name === presetName);
    if (!preset) return;
    const newPin = makePin();
    setError(null);
    try {
      channel.current = await openChannel(newPin, (m) => onMessageRef.current(m));
      setState({ phase: "lobby", players: [], settings });
      setPin(newPin);
    } catch (err) {
      console.error(err);
      setError("Could not reach the realtime server. Check your connection and try again.");
    }
  }

  // Questions are drawn at start, so options changed in the lobby still apply.
  function startGame() {
    const preset = livePresets.find((p) => p.name === presetName);
    if (!preset) return;
    const order = settings.shuffle ? shuffleArray(preset.live) : preset.live;
    questions.current = order.slice(0, chosenCount).map((q) => prepare(q, settings.shuffle));
    askQuestion(0);
  }

  function changeSettings(next: GameSettings) {
    setSettings(next);
    // Phones re-read this, so their "what the host's screen shows" notice stays true.
    setState((s) => (s.phase === "lobby" ? { ...s, settings: next } : s));
  }

  // The channel callback is created once; route it to the latest handler.
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  function next() {
    if (state.phase !== "reveal") return;
    if (state.index + 1 < state.total) askQuestion(state.index + 1);
    else setState({ phase: "podium", players: ranked(state.players), played: state.total, total: state.total });
  }

  function endGame() {
    const s = stateRef.current;
    if (s.phase === "lobby") {
      if (s.players.length && !window.confirm("Cancel this game? Everyone who joined is sent back.")) return;
      return newGame();
    }
    if (!window.confirm("End the game now and show the final results?")) return;
    setDeadline(null);
    // A question still open when the game ends doesn't count as played.
    const played = s.phase === "reveal" ? s.index + 1 : s.phase === "question" ? s.index : 0;
    setState({ phase: "podium", players: ranked(s.players), played, total: questions.current.length });
  }

  // Space or Enter drives the game while screen-sharing, unless a control has focus.
  const nextRef = useRef(next);
  const endRef = useRef(endQuestion);
  useEffect(() => {
    nextRef.current = next;
    endRef.current = endQuestion;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== " " && e.key !== "Enter") return;
      if (e.target instanceof Element && e.target.closest("button, a, input, select, textarea, summary")) return;
      const phase = stateRef.current.phase;
      if (phase === "question") endRef.current();
      else if (phase === "reveal") nextRef.current();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function newGame() {
    channel.current?.send({ kind: "cancelled" });
    channel.current?.close();
    channel.current = null;
    setPin(null);
    setDeadline(null);
    setState({ phase: "lobby", players: [] });
  }

  // Names link to answers only where answers are rows (choices, typed text), not order or match.
  const links = state.phase === "reveal" && !!state.picks && Object.keys(state.picks).length > 0 ? true : undefined;

  const joinUrl = pin && typeof window !== "undefined" ? `${window.location.origin}/live/join?pin=${pin}` : "";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      {inGame ? (
        <button
          type="button"
          onClick={endGame}
          className="text-sm text-muted-fg underline-offset-2 hover:text-foreground hover:underline"
        >
          {state.phase === "lobby" ? "Cancel game" : "End game"}
        </button>
      ) : (
        <Link href="/" className="text-sm text-muted-fg hover:text-foreground">
          Home
        </Link>
      )}

      {!pin && (
        <section className="mt-4 max-w-2xl">
          <h1 className="text-balance text-3xl font-bold">Host a live team quiz</h1>
          <p className="mt-2 text-pretty text-muted-fg">
            Teammates join from their phones with a PIN and a nickname, no account needed. Everyone answers the same
            question against the clock, then sees who got it right.
          </p>
          <form onSubmit={createGame} className="mt-8 space-y-6">
            <fieldset>
              <legend className="font-medium">Question set</legend>
              <PresetPicker value={presetName} onChange={setPresetName} />
            </fieldset>
            <fieldset>
              <legend className="font-medium">Questions</legend>
              <Segmented
                name="count"
                values={countOptions}
                value={chosenCount}
                onChange={setCount}
                label={(n) => (n === presetSize ? `All ${n}` : String(n))}
              />
            </fieldset>
            <fieldset>
              <legend className="font-medium">Seconds per question</legend>
              <Segmented name="seconds" values={SECONDS} value={seconds} onChange={setSeconds} />
              <p className="mt-1 text-sm text-muted-fg">
                Typed answers get 1.5× this, putting in order and matching get 2×.
              </p>
            </fieldset>
            <GameOptions settings={settings} onChange={setSettings} />
            {error && (
              <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
                {error}
              </p>
            )}
            <button type="submit" className={primaryBtn}>
              Create game
            </button>
          </form>
        </section>
      )}

      {pin && state.phase === "lobby" && (
        <section className="mt-4">
          <p className="text-muted-fg">Game PIN. Teammates open the link below, or enter the PIN at /live/join</p>
          <p className="mt-1 font-mono text-[clamp(3.5rem,14vw,8rem)] font-bold leading-none tracking-tight tabular-nums">
            {pin.slice(0, 3)}
            <span className="text-muted-fg"> </span>
            {pin.slice(3)}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <code className="min-w-0 truncate rounded-lg bg-card-muted px-3 py-2 font-mono text-sm">{joinUrl}</code>
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => {
                navigator.clipboard.writeText(joinUrl).then(() => setCopied(true), () => {});
              }}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          {!realtimeConfigured && (
            <p className="mt-4 max-w-xl rounded-lg border border-border bg-card p-3 text-sm text-subtle">
              Local mode: realtime isn&apos;t set up, so players can only join from other tabs in this browser. Add
              the Supabase keys to let phones join.
            </p>
          )}

          <details className="group mt-6 max-w-2xl rounded-xl border border-border bg-card">
            <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl px-4 py-3 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
              <span className="text-sm text-muted-fg">{settingsSummary(settings)}</span>
              <span className="text-sm font-medium underline underline-offset-2">
                <span className="group-open:hidden">Change options</span>
                <span className="hidden group-open:inline">Done</span>
              </span>
            </summary>
            <div className="space-y-6 border-t border-border px-4 pt-4 pb-5">
              <GameOptions settings={settings} onChange={changeSettings} />
              <p className="text-sm text-muted-fg">Players who already joined see the change right away.</p>
            </div>
          </details>

          <div className="mt-10 flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold">
              Players <span className="font-mono text-muted-fg tabular-nums">{state.players.length}</span>
            </h2>
            <button type="button" className={primaryBtn} disabled={!state.players.length} onClick={startGame}>
              Start game
            </button>
          </div>
          {state.players.length ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-live="polite">
              {state.players.map((p) => (
                <li key={p.id} className="animate-pop rounded-lg border border-border bg-card px-3 py-2 font-medium">
                  {p.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted-fg">Waiting for the first player to join…</p>
          )}
        </section>
      )}

      {state.phase === "question" && (
        <section className="mt-4 space-y-6">
          <div className="flex items-center justify-between gap-4 text-sm text-muted-fg">
            <span>
              Question <span className="tabular-nums">{state.index + 1}</span> of{" "}
              <span className="tabular-nums">{state.total}</span>
            </span>
            <span aria-live="polite">
              <span className="font-mono font-semibold text-foreground tabular-nums">{state.answeredIds.length}</span> of{" "}
              <span className="tabular-nums">{state.players.length}</span> answered
            </span>
          </div>
          <Countdown left={left} total={state.seconds} large />
          <QuestionContext question={state.question} />
          <div className="text-[clamp(1.125rem,1.6vw,1.5rem)] [overflow-wrap:anywhere] [&_p]:text-[length:inherit] [&_li]:text-[length:inherit]">
            <QuizPrompt prompt={state.question.prompt} />
          </div>
          {state.question.type === "multi" && <p className="text-sm text-muted-fg">Pick every answer that applies.</p>}
          <HostAnswerArea question={state.question} />
          <div className="flex items-center gap-3">
            <button type="button" className={secondaryBtn} onClick={endQuestion}>
              End question now
            </button>
            <span className="text-sm text-muted-fg">or press Space</span>
          </div>
        </section>
      )}

      {state.phase === "reveal" && (
        <section className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-6">
            <p className="text-sm text-muted-fg">
              Question <span className="tabular-nums">{state.index + 1}</span> of{" "}
              <span className="tabular-nums">{state.total}</span>
            </p>
            <p className="text-pretty text-[clamp(1.25rem,2vw,1.75rem)] font-semibold [overflow-wrap:anywhere]">
              <GlossaryText text={questionLine(state.question.prompt)} />
            </p>
            {(state.question.prompt.includes("```") || "code" in state.question) && (
              <details>
                <summary className="cursor-pointer text-sm text-muted-fg underline underline-offset-2">
                  Show the code from the question
                </summary>
                <div className="mt-3 space-y-3">
                  <QuizPrompt prompt={state.question.prompt} />
                  {"code" in state.question && <pre className={codeBlock}>{state.question.code}</pre>}
                </div>
              </details>
            )}
            {BOARD_CAPTION[state.question.type] && (
              <p className="text-sm text-muted-fg">{BOARD_CAPTION[state.question.type]}</p>
            )}
            <OptionBoard
              options={state.rows}
              correctIds={state.answerIds}
              counts={Object.fromEntries(state.rows.map((r) => [r.id, r.count]))}
              voters={state.voters}
              stacked
              lead={leadFor(state.question.type)}
              code={isCodeType(state.question.type)}
              markRight={state.question.type !== "order" && state.question.type !== "match"}
              emphasis={!lit ? null : "option" in lit ? [lit.option] : (state.picks?.[lit.player] ?? [])}
              onHover={links && ((id) => setHover(id ? { option: id } : null))}
            />
            {Object.values(state.results).every((r) => !r.answered) && (
              <p className="text-muted-fg">Nobody answered in time.</p>
            )}
            {state.explanation && (
              <p className="max-w-[65ch] text-pretty text-lg">
                <GlossaryText text={state.explanation} />
              </p>
            )}
          </div>
          <div className="space-y-4 lg:sticky lg:top-8 lg:self-start">
            <div className="flex items-center gap-3">
              <button type="button" className={primaryBtn} onClick={next}>
                {state.index + 1 < state.total ? "Next question" : "Show final results"}
              </button>
              <span className="text-sm text-muted-fg">or press Space</span>
            </div>
            {settings.names !== "off" && (
              <WhoAnswered
                players={state.players}
                results={state.results}
                options={state.rows}
                picks={state.picks}
                said={state.said}
                lead={leadFor(state.question.type)}
                hover={lit}
                pinned={pinned}
                onHover={links && setHover}
                onPin={links && ((h) => setPinned((cur) => (JSON.stringify(cur) === JSON.stringify(h) ? null : h)))}
              />
            )}
            {settings.leaderboard && (
              <>
                <h2 className="pt-2 text-xl font-semibold">Top 5</h2>
                <Leaderboard
                  players={ranked(state.players)}
                  limit={5}
                  gained={Object.fromEntries(Object.entries(state.results).map(([id, r]) => [id, r.gained]))}
                />
              </>
            )}
          </div>
        </section>
      )}

      {state.phase === "podium" && (
        <section className="mt-4 space-y-8">
          <div>
            <h1 className="text-3xl font-bold">Final results</h1>
            {state.played < state.total && (
              <p className="mt-1 text-muted-fg">
                Ended early, after {state.played} of {state.total} questions.
              </p>
            )}
          </div>
          <Podium players={state.players} />
          {state.players.length > 3 && <Leaderboard players={state.players} />}
          <button type="button" className={primaryBtn} onClick={newGame}>
            Host another game
          </button>
        </section>
      )}
    </main>
  );
}

/** Same look as the admin "Quiz presets" dialog, but picks one set. */
function PresetPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PresetCategory | "all">("all");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = livePresets.filter((p) => {
    const text = `${p.name} ${p.description} ${p.category}`.toLowerCase();
    return (category === "all" || p.category === category) && words.every((w) => text.includes(w));
  });
  const current = livePresets.find((p) => p.name === value);
  const pill = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
      active ? "bg-foreground text-background" : "border border-border-strong hover:bg-hover"
    }`;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQuery("");
          setCategory("all");
          dialog.current?.showModal();
          search.current?.focus();
        }}
        className="mt-2 flex w-full items-center gap-4 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{current?.name ?? "Pick a question set"}</span>
          {current && (
            <>
              <span className="mt-1 block text-pretty text-sm text-muted">{current.description}</span>
              <span className="mt-2 block text-xs text-muted-fg">
                {current.category} · {current.live.length} questions
              </span>
            </>
          )}
        </span>
        <span className="shrink-0 text-sm font-semibold text-blue-600 dark:text-blue-400">Change</span>
      </button>

      <dialog
        ref={dialog}
        closedby="any"
        aria-labelledby="live-preset-title"
        className="mx-auto mt-[3vh] max-h-[94vh] w-[min(80rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm open:flex open:animate-pop"
      >
        <div className="px-6 pt-6 sm:px-8 sm:pt-8">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 id="live-preset-title" className="text-xl font-bold">
                Question sets
              </h2>
              <p className="text-sm text-muted">Pick one for this game.</p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="grid h-8 w-8 place-items-center rounded-full text-muted-fg hover:bg-background"
            >
              ×
            </button>
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <label htmlFor="live-preset-search" className="sr-only">
              Search question sets
            </label>
            <input
              id="live-preset-search"
              ref={search}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              placeholder="Search, e.g. senior, react"
              className="min-w-0 flex-1 rounded-lg border border-border-strong bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-fg focus:border-blue-400"
            />
            <span aria-live="polite" className="text-xs text-muted-fg">
              {shown.length} of {livePresets.length}
            </span>
          </div>
          <div
            role="group"
            aria-label="Category"
            className="-mx-6 mb-4 flex gap-1.5 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {(["all", ...presetCategories] as const).map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={pill(category === c)}>
                {c === "all" ? "All" : c}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 sm:px-8">
          {shown.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
              No question set matches{query ? ` “${query}”` : ""}
              {category !== "all" ? ` in ${category}` : ""}.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  search.current?.focus();
                }}
                className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Show all
              </button>
            </p>
          )}
          {presetCategories.map((cat) => {
            const inCat = shown.filter((p) => p.category === cat);
            if (inCat.length === 0) return null;
            return (
              <section key={cat} aria-labelledby={`live-cat-${cat}`} className="mb-6 last:mb-0">
                <h3 id={`live-cat-${cat}`} className="mb-2 text-sm font-bold text-subtle">
                  {cat}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {inCat.map((p) => {
                    const on = p.name === value;
                    return (
                      <button
                        key={p.name}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          onChange(p.name);
                          dialog.current?.close();
                        }}
                        className={`relative flex flex-col items-start rounded-xl border p-4 pr-10 text-left transition-colors ${
                          on ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500" : "border-border hover:border-blue-400"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full border text-xs font-bold ${
                            on ? "border-blue-600 bg-blue-600 text-white" : "border-border-strong"
                          }`}
                        >
                          {on ? "✓" : ""}
                        </span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="mt-1 block text-sm text-muted">{p.description}</span>
                        <span className="mt-2 block text-xs text-muted-fg">{p.live.length} questions</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </dialog>
    </>
  );
}

function Segmented({
  name,
  values,
  value,
  onChange,
  label = String,
}: {
  name: string;
  values: number[];
  value: number;
  onChange: (v: number) => void;
  label?: (v: number) => string;
}) {
  return (
    <div className="mt-2 inline-flex rounded-lg bg-switcher p-1">
      {values.map((v) => (
        <label
          key={v}
          className="cursor-pointer rounded-md px-4 py-2 font-mono text-sm tabular-nums text-subtle has-checked:bg-switcher-active has-checked:text-switcher-fg-active has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={v}
            checked={v === value}
            onChange={() => onChange(v)}
            className="sr-only"
          />
          {label(v)}
        </label>
      ))}
    </div>
  );
}

/** The options that shape a game; editable on the setup form and again in the lobby. */
function GameOptions({ settings, onChange }: { settings: GameSettings; onChange: (s: GameSettings) => void }) {
  return (
    <>
      <fieldset>
        <legend className="font-medium">After each question, the shared screen shows</legend>
        <p className="mt-1 text-sm text-muted-fg">Players are told this when they join.</p>
        <div className="mt-3 grid gap-2">
          {NAME_CHOICES.map((c) => (
            <label
              key={c.value}
              className="flex cursor-pointer items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-hover has-checked:border-foreground has-checked:ring-1 has-checked:ring-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="names"
                value={c.value}
                checked={settings.names === c.value}
                onChange={() => onChange({ ...settings, names: c.value })}
                className="size-4 shrink-0 accent-foreground"
              />
              <span className="flex-1">
                <span className="block font-medium">{c.title}</span>
                <span className="block text-pretty text-sm text-muted-fg">{c.body}</span>
              </span>
              <NamesPreview kind={c.value} />
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-1">
        <legend className="mb-2 font-medium">Scoring and order</legend>
        <Toggle
          checked={settings.speedBonus}
          onChange={(v) => onChange({ ...settings, speedBonus: v })}
          title="Speed bonus"
          body="Faster right answers score more, from 1,000 down to 500. Off: every right answer scores 1,000."
        />
        <Toggle
          checked={settings.leaderboard}
          onChange={(v) => onChange({ ...settings, leaderboard: v })}
          title="Top 5 after each question"
          body="Off: the shared screen keeps scores hidden until the final results."
        />
        <Toggle
          checked={settings.shuffle}
          onChange={(v) => onChange({ ...settings, shuffle: v })}
          title="Shuffle questions and answers"
          body="Off: questions and answers keep the order of the set."
        />
      </fieldset>
    </>
  );
}

function Toggle({
  checked,
  onChange,
  title,
  body,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  body: string;
}) {
  return (
    <label className="-mx-2 flex cursor-pointer gap-3 rounded-lg p-2 transition-colors hover:bg-hover">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 size-4 shrink-0 accent-foreground"
      />
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-pretty text-sm text-muted-fg">{body}</span>
      </span>
    </label>
  );
}

/** A thumbnail of the reveal panel for each naming choice. */
function NamesPreview({ kind }: { kind: NameReveal }) {
  const chip = (name: string, letter?: string, dim = false) => (
    <span
      className={`inline-flex items-center gap-1 rounded border border-border bg-background py-0.5 pl-1.5 text-[11px] font-medium ${
        letter ? "pr-0.5" : "pr-1.5"
      } ${dim ? "text-muted-fg" : ""}`}
    >
      {name}
      {letter && (
        <span className="grid size-4 place-items-center rounded-sm bg-foreground font-mono text-[10px] font-bold text-background">
          {letter}
        </span>
      )}
    </span>
  );
  return (
    <span aria-hidden className="hidden w-44 shrink-0 space-y-1.5 rounded-lg bg-card-muted p-2.5 sm:block">
      {kind === "off" ? (
        [80, 45, 20].map((w) => (
          <span key={w} className="block h-2 rounded-full bg-foreground/20" style={{ width: `${w}%` }} />
        ))
      ) : (
        <>
          <span className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">Right</span>
            {chip("Ana", kind === "picks" ? "B" : undefined)}
            {chip("Ben", kind === "picks" ? "B" : undefined)}
          </span>
          <span className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold text-red-700 dark:text-red-400">Missed</span>
            {chip("Cy", kind === "picks" ? "A" : undefined)}
          </span>
        </>
      )}
    </span>
  );
}

/** Top three, in reading order 1-2-3, laid out on steps as 2nd, 1st, 3rd. */
function Podium({ players }: { players: GameState["players"] }) {
  const steps = [
    { p: players[0], place: 1, h: "h-36" },
    { p: players[1], place: 2, h: "h-24" },
    { p: players[2], place: 3, h: "h-16" },
  ];
  return (
    <ol className="grid grid-cols-3 items-end gap-3">
      {steps.map(({ p, place, h }) => (
        <li key={place} aria-hidden={!p} className={`${p ? "" : "invisible"} flex flex-col items-center gap-2 ${place === 1 ? "order-2" : place === 2 ? "order-1" : "order-3"}`}>
          {p && (
            <>
              <span className="max-w-full truncate text-center font-semibold" title={p.name}>
                {p.name}
              </span>
              <span className="font-mono text-sm text-muted-fg tabular-nums">{p.score}</span>
            </>
          )}
          <div
            className={`grid w-full ${h} place-items-center rounded-t-xl border border-b-0 border-border ${
              place === 1 ? "bg-foreground text-background" : "bg-card"
            } animate-pop`}
            style={{ animationDelay: `${(3 - place) * 200}ms` }}
          >
            <span className="font-mono text-2xl font-bold tabular-nums" aria-label={`Place ${place}`}>
              {place}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
