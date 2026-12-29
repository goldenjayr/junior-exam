import { StrictMode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { quizQuestions } from "@/lib/quiz";
import type { QuizQuestion } from "@/lib/quiz/types";
import { withSessionShuffledChoices } from "@/lib/quiz/choice-order";
import Ask from "./Ask";
import Preferences from "./Preferences";
import { DEFAULT_CONFIG, gaps, pickQuestion, poolFor, record, type Config, type History } from "./pick";
import "./popup.css";

declare global {
  interface Window {
    webkit?: { messageHandlers: { app?: { postMessage: (m: unknown) => void } } };
  }
}

/** Talks to the Mac app. In a plain browser (development) it does nothing. */
const send = (message: Record<string, unknown>) => window.webkit?.messageHandlers.app?.postMessage(message);

function load<T>(key: string, fallback: T): T {
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
  } catch {
    return fallback;
  }
}

type View = "idle" | "ask" | "settings";
/** `turn` makes every ask a fresh one, even if the same question comes round again. */
type Current = { question: QuizQuestion; turn: number; missedBefore: boolean };

function App() {
  const [view, setView] = useState<View>("idle");
  const [config, setConfig] = useState(() => load<Config>("config", DEFAULT_CONFIG));
  const [history, setHistory] = useState(() => load<History>("history", {}));
  const [current, setCurrent] = useState<Current | null>(null);
  const [answered, setAnswered] = useState(false);
  const [openAtLogin, setOpenAtLogin] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem("config", JSON.stringify(config));
    const { min, max } = gaps[config.frequency];
    send({ type: "config", min, max, skipCalls: config.skipCalls });
  }, [config]);

  useEffect(() => localStorage.setItem("history", JSON.stringify(history)), [history]);

  function next(id?: number) {
    const picked = quizQuestions.find((q) => q.id === id) ?? pickQuestion(poolFor(quizQuestions, config), history) ?? pickQuestion(quizQuestions, history)!;
    const turn = Date.now();
    setCurrent({
      question: withSessionShuffledChoices(picked, sessionStorage, String(turn)),
      turn,
      missedBefore: history[picked.id]?.correct === false,
    });
    setAnswered(false);
    setView("ask");
    window.scrollTo(0, 0);
  }

  function close() {
    setCurrent(null);
    setView("idle");
    send({ type: "close" });
  }

  // The app says what to show. An unanswered question is kept rather than replaced.
  useEffect(() => {
    const onApp = (e: Event) => {
      const { show, login, id } = (e as CustomEvent<{ show?: "ask" | "settings"; login?: boolean; id?: number }>).detail;
      if (login !== undefined) setOpenAtLogin(login);
      if (show === "settings") setView("settings");
      if (show === "ask") {
        if (current && !answered) setView("ask");
        else next(id);
      }
    };
    window.addEventListener("app", onApp);
    return () => window.removeEventListener("app", onApp);
  });

  // The window is only shown once its content has a size, so it never opens blank.
  // Observers are paused while the window is hidden, so the first size is sent by hand.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || view === "idle") return;
    const report = () => send({ type: "size", height: Math.ceil(el.getBoundingClientRect().height) });
    const observer = new ResizeObserver(report);
    observer.observe(el);
    report();
    return () => observer.disconnect();
  }, [view, current]);

  return (
    <div ref={root}>
      {current && (
        <Ask
          key={current.turn}
          question={current.question}
          missedBefore={current.missedBefore}
          hidden={view !== "ask"}
          onAnswered={(correct) => {
            setAnswered(true);
            setHistory((h) => record(h, current.question.id, correct));
          }}
          onAnother={() => next()}
          onClose={close}
          onSettings={() => setView("settings")}
        />
      )}
      {view === "settings" && (
        <Preferences
          config={config}
          onChange={(patch) => setConfig((c) => ({ ...c, ...patch }))}
          openAtLogin={openAtLogin}
          onOpenAtLogin={(on) => send({ type: "login", on })}
          onDone={() => (current ? setView("ask") : close())}
        />
      )}
    </div>
  );
}

const dark = window.matchMedia("(prefers-color-scheme: dark)");
const applyTheme = () => document.documentElement.classList.toggle("dark", dark.matches);
applyTheme();
dark.addEventListener("change", applyTheme);

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);

// `npm run mac:web` in a browser: open #settings, #ask or a question id like #181, since no Mac app is there to ask.
if (!window.webkit?.messageHandlers.app) {
  const show = location.hash === "#settings" ? "settings" : "ask";
  setTimeout(() => window.dispatchEvent(new CustomEvent("app", { detail: { show, id: Number(location.hash.slice(1)) } })), 50);
}
