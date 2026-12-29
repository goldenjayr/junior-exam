import { useEffect, useRef, type ReactNode } from "react";
import { quizQuestions } from "@/lib/quiz";
import { quizTopics, type QuizDifficulty } from "@/lib/quiz/types";
import { topicLabels } from "./labels";
import { gaps, poolFor, type Config, type Frequency } from "./pick";
import { primaryButton } from "./ui";

const frequencyLabels: Record<Frequency, string> = { rarely: "Rarely", sometimes: "Sometimes", often: "Often" };
const difficultyLabels: Record<QuizDifficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

const choice =
  "cursor-pointer rounded-lg border border-border-strong px-3 py-1.5 text-sm font-medium text-subtle transition-colors hover:bg-hover has-[:checked]:border-blue-600 has-[:checked]:bg-blue-600 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

function Choice({ type = "checkbox", name, checked, onChange, children }: {
  type?: "checkbox" | "radio";
  name?: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className={choice}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

function Group({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <fieldset className="py-4">
      <legend className="float-left w-full text-sm font-bold">{title}</legend>
      <div className="clear-both flex flex-wrap gap-2 pt-3">{children}</div>
      <p className="mt-3 text-sm text-muted" aria-live="polite">{note}</p>
    </fieldset>
  );
}

function Toggle({ title, hint, on, onChange }: { title: string; hint: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 py-3">
      <span>
        <span className="block text-sm font-bold">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
        className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-muted transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-blue-600 checked:before:translate-x-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
    </label>
  );
}

const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export default function Preferences({ config, onChange, openAtLogin, onOpenAtLogin, onDone }: {
  config: Config;
  onChange: (patch: Partial<Config>) => void;
  openAtLogin: boolean;
  onOpenAtLogin: (on: boolean) => void;
  onDone: () => void;
}) {
  const count = poolFor(quizQuestions, config).length;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <main>
      <div className="px-6 pt-5 pb-2">
        <h1 ref={heading} tabIndex={-1} className="text-xl font-bold outline-none">Settings</h1>
        <div className="divide-y divide-border">
          <Group title="How often should it ask?" note={`${gaps[config.frequency].summary}, at random times. Breaks don't count.`}>
            {(Object.keys(gaps) as Frequency[]).map((f) => (
              <Choice key={f} type="radio" name="frequency" checked={config.frequency === f} onChange={() => onChange({ frequency: f })}>
                {frequencyLabels[f]}
              </Choice>
            ))}
          </Group>

          <Group title="What should it ask about?" note={config.topics.length ? "Only the topics you picked." : "Everything. Pick topics to narrow it down."}>
            <Choice checked={!config.topics.length} onChange={() => onChange({ topics: [] })}>All topics</Choice>
            {quizTopics.map((t) => (
              <Choice key={t} checked={config.topics.includes(t)} onChange={() => onChange({ topics: toggled(config.topics, t) })}>
                {topicLabels[t]}
              </Choice>
            ))}
          </Group>

          <Group title="How hard?" note={
              count === 0
                ? "No questions match, so it will ask from everything."
                : `${count} ${count === 1 ? "question matches" : "questions match"} your topics and difficulty.`
            }>
            <Choice checked={!config.difficulties.length} onChange={() => onChange({ difficulties: [] })}>Any</Choice>
            {(Object.keys(difficultyLabels) as QuizDifficulty[]).map((d) => (
              <Choice key={d} checked={config.difficulties.includes(d)} onChange={() => onChange({ difficulties: toggled(config.difficulties, d) })}>
                {difficultyLabels[d]}
              </Choice>
            ))}
          </Group>

          <div className="divide-y divide-border">
            <Toggle
              title="Stay quiet during calls"
              hint="Waits until you hang up."
              on={config.skipCalls}
              onChange={(skipCalls) => onChange({ skipCalls })}
            />
            <Toggle
              title="Open when I log in"
              hint="Starts by itself after a restart."
              on={openAtLogin}
              onChange={onOpenAtLogin}
            />
          </div>
        </div>
      </div>
      <footer className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-border bg-card px-6 py-4">
        <p className="text-sm text-muted">Changes save as you go.</p>
        <button type="button" onClick={onDone} className={primaryButton}>Done</button>
      </footer>
    </main>
  );
}
