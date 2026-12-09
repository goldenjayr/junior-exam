"use client";
import { useRef, useState } from "react";
import {
  quizQuestions,
  quizTopics,
} from "@/lib/quiz/index";
import { combinePresets, presetCategories, quizPresets, type PresetCategory } from "@/lib/quiz/presets";
import type { QuizQuestion, QuizMode } from "@/lib/quiz/types";
import { clampMinutes, minutesToSeconds } from "@/lib/time-attack";
import { domainLabels, domains, levelLabels, levels, questionTags, skillLabels, skills } from "@/lib/tags";
import QuizIllustration from "@/components/quiz/QuizIllustration";
import QuizPrompt from "@/components/quiz/QuizPrompt";

const difficulties = ["easy", "medium", "hard"] as const;
// A Record so a new question type is a compile error here until it is listed.
const types = Object.keys({ single: 1, multi: 1, boolean: 1, fill: 1, order: 1, snippet: 1, match: 1, hotspot: 1, output: 1 } satisfies Record<
  QuizQuestion["type"],
  1
>) as QuizQuestion["type"][];

const difficultyBadge: Record<QuizQuestion["difficulty"], string> = {
  easy: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
  medium: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300",
  hard: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};

function toggleFilterValue(current: Set<string>, value: string): Set<string> {
  const next = new Set(current);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

function filterPillClass(active: boolean) {
  return `rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
    active
      ? "bg-foreground text-background"
      : "border border-border-strong hover:bg-hover"
  }`;
}

const allTags = new Map(quizQuestions.map((q) => [q.id, questionTags(q)]));
const presentDomains = domains.filter((d) => [...allTags.values()].some((t) => t.domains.includes(d)));

const examinerIds = ["jayr", "jack", "iven", "andrei", "neil", "pragya"];
const presetMinutes = [5, 10, 15, 30, 45, 60] as const;

export default function QuizAdminPage() {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [difficultiesFilter, setDifficultiesFilter] = useState<Set<string>>(
    () => new Set()
  );
  const [topicsFilter, setTopicsFilter] = useState<Set<string>>(() => new Set());
  const [typesFilter, setTypesFilter] = useState<Set<string>>(() => new Set());
  const [levelFilter, setLevelFilter] = useState<Set<string>>(() => new Set());
  const [domainFilter, setDomainFilter] = useState<Set<string>>(() => new Set());
  const [skillFilter, setSkillFilter] = useState<Set<string>>(() => new Set());
  const [onlySelected, setOnlySelected] = useState(false);
  const [examiner, setExaminer] = useState(examinerIds[0]);
  const [mode, setMode] = useState<QuizMode>("assessment");
  const [timeMode, setTimeMode] = useState<"off" | "preset" | "custom">("off");
  const [presetMin, setPresetMin] = useState<(typeof presetMinutes)[number]>(15);
  const [customMin, setCustomMin] = useState(20);
  const [shuffle, setShuffle] = useState(false);
  const presetDialog = useRef<HTMLDialogElement>(null);
  const presetSearch = useRef<HTMLInputElement>(null);
  const [presetQuery, setPresetQuery] = useState("");
  const presetWords = presetQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const [presetCategory, setPresetCategory] = useState<PresetCategory | "all">("all");
  const [picked, setPicked] = useState<string[]>([]);
  const shownPresets = quizPresets.filter((p) => {
    const text = `${p.name} ${p.description} ${p.category}`.toLowerCase();
    return (presetCategory === "all" || p.category === presetCategory) && presetWords.every((w) => text.includes(w));
  });
  const pickedPresets = quizPresets.filter((p) => picked.includes(p.name));
  const combined = combinePresets(pickedPresets);
  const togglePicked = (name: string) =>
    setPicked((xs) => (xs.includes(name) ? xs.filter((x) => x !== name) : [...xs, name]));
  function applyPicked(add: boolean) {
    loadSet(add ? [...selected, ...combined.ids] : combined.ids);
    presetDialog.current?.close();
  }
  const previewDialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<QuizQuestion | null>(null);

  const visible = quizQuestions.filter(
    (q) =>
      (!onlySelected || selected.has(q.id)) &&
      (difficultiesFilter.size === 0 || difficultiesFilter.has(q.difficulty)) &&
      (topicsFilter.size === 0 || topicsFilter.has(q.topic)) &&
      (typesFilter.size === 0 || typesFilter.has(q.type)) &&
      (levelFilter.size === 0 || levelFilter.has(allTags.get(q.id)!.level)) &&
      (skillFilter.size === 0 || skillFilter.has(allTags.get(q.id)!.skill)) &&
      (domainFilter.size === 0 || allTags.get(q.id)!.domains.some((d) => domainFilter.has(d))) &&
      (q.prompt + q.topic + q.type)
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  const selectedQuestions = quizQuestions.filter((q) => selected.has(q.id));
  const ids = selectedQuestions.map((q) => q.id);

  const timeSeconds =
    timeMode === "off"
      ? null
      : minutesToSeconds(timeMode === "preset" ? presetMin : customMin);

  const link = ids.length
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/quiz?q=${ids.join(",")}&e=${examiner}&mode=${mode}${
        timeSeconds ? `&t=${timeSeconds}` : ""
      }${shuffle ? "&s=1" : ""}`
    : "";

  function toggle(id: number) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setCopied(false);
  }

  // ponytail: one-step undo for Clear all, only offered while the quiz is still empty
  const [cleared, setCleared] = useState<number[] | null>(null);
  function clearAll() {
    setCleared([...selected]);
    loadSet([]);
  }

  function loadSet(setIds: number[]) {
    setSelected(new Set(setIds));
    setCopied(false);
  }

  const allVisibleSelected =
    visible.length > 0 && visible.every((q) => selected.has(q.id));

  function toggleSelectVisible() {
    setSelected((s) => {
      const next = new Set(s);
      if (allVisibleSelected) {
        for (const q of visible) next.delete(q.id);
      } else {
        for (const q of visible) next.add(q.id);
      }
      return next;
    });
    setCopied(false);
  }

  return (
    <main className="min-h-screen bg-background p-6 pb-24 text-foreground sm:p-8 sm:pb-24 lg:pb-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 animate-fade-up">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400">
            Admin
          </p>
          <h1 className="text-3xl font-bold">Quiz Builder</h1>
          <p className="mt-1 text-muted">
            Pick knowledge questions, set mode and timer, copy a shareable link.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="min-w-0 animate-fade-up">
            <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm lg:sticky lg:top-6 lg:z-10">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions…"
                className="rounded-lg border border-border-strong px-3 py-1.5 text-sm outline-none placeholder:text-muted focus:border-blue-400"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDifficultiesFilter(new Set())}
                  className={filterPillClass(difficultiesFilter.size === 0)}
                >
                  all
                </button>
                {difficulties.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setDifficultiesFilter((s) => toggleFilterValue(s, d))
                    }
                    className={filterPillClass(difficultiesFilter.has(d))}
                  >
                    {d}
                  </button>
                ))}
                <span aria-hidden className="mx-1 hidden text-muted-fg sm:inline">|</span>
                <button
                  type="button"
                  onClick={() => setOnlySelected(!onlySelected)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    onlySelected
                      ? "bg-blue-600 text-white"
                      : "border border-border-strong hover:bg-hover"
                  }`}
                >
                  ✓ Selected{selected.size ? ` (${selected.size})` : ""}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTopicsFilter(new Set())}
                  className={filterPillClass(topicsFilter.size === 0)}
                >
                  all
                </button>
                {quizTopics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setTopicsFilter((s) => toggleFilterValue(s, t))
                    }
                    className={filterPillClass(topicsFilter.has(t))}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTypesFilter(new Set())}
                  className={filterPillClass(typesFilter.size === 0)}
                >
                  all
                </button>
                {types.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setTypesFilter((s) => toggleFilterValue(s, t))
                    }
                    className={filterPillClass(typesFilter.has(t))}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <details className="group rounded-lg border border-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-subtle">
                  <span>
                    Level, domain and skill
                    {levelFilter.size + domainFilter.size + skillFilter.size > 0 &&
                      ` (${levelFilter.size + domainFilter.size + skillFilter.size} active)`}
                  </span>
                  <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
                </summary>
                <div className="flex flex-col gap-2 border-t border-border p-3">
              {(
                [
                  ["Level", levels, levelLabels, levelFilter, setLevelFilter],
                  ["Domain", presentDomains, domainLabels, domainFilter, setDomainFilter],
                  ["Skill", skills, skillLabels, skillFilter, setSkillFilter],
                ] as const
              ).map(([name, values, labels, active, setActive]) => (
                <div key={name} role="group" aria-label={`${name} filter`} className="flex flex-wrap items-center gap-1.5">
                  <span className="w-12 text-xs font-semibold text-muted">{name}</span>
                  <button type="button" onClick={() => setActive(new Set())} className={`${filterPillClass(active.size === 0)} normal-case`}>
                    all
                  </button>
                  {(values as readonly string[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={active.has(v)}
                      onClick={() => setActive((s) => toggleFilterValue(s, v))}
                      className={`${filterPillClass(active.has(v))} normal-case`}
                    >
                      {(labels as Record<string, string>)[v]}
                    </button>
                  ))}
                </div>
              ))}
                </div>
              </details>
              <p className="flex items-center gap-3 text-xs text-muted" aria-live="polite">
                <span>
                  {visible.length} of {quizQuestions.length} questions
                </span>
                {(difficultiesFilter.size + topicsFilter.size + typesFilter.size + levelFilter.size + domainFilter.size + skillFilter.size > 0 || query) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setDifficultiesFilter(new Set());
                      setTopicsFilter(new Set());
                      setTypesFilter(new Set());
                      setLevelFilter(new Set());
                      setDomainFilter(new Set());
                      setSkillFilter(new Set());
                    }}
                    className="font-semibold text-foreground underline underline-offset-2"
                  >
                    Clear filters
                  </button>
                )}
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {visible.length > 0 && (
                <div className="flex items-center gap-3 border-b border-border bg-card-muted/80 px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    ref={(el) => {
                      if (el) {
                        el.indeterminate =
                          !allVisibleSelected &&
                          visible.some((q) => selected.has(q.id));
                      }
                    }}
                    onChange={toggleSelectVisible}
                    className="h-4 w-4 shrink-0 accent-blue-600"
                    aria-label={
                      allVisibleSelected
                        ? "Deselect all visible questions"
                        : "Select all visible questions"
                    }
                  />
                  <button
                    type="button"
                    onClick={toggleSelectVisible}
                    className="text-xs font-semibold text-subtle hover:text-blue-600"
                  >
                    {allVisibleSelected
                      ? `Deselect all (${visible.length})`
                      : `Select all (${visible.length})`}
                  </button>
                </div>
              )}
              {visible.map((q) => {
                const checked = selected.has(q.id);
                return (
                  <label
                    key={q.id}
                    className={`flex cursor-pointer items-center gap-3 border-b border-border px-4 py-3 transition-colors last:border-b-0 ${
                      checked ? "bg-blue-50/60 dark:bg-blue-950/40" : "hover:bg-hover"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(q.id)}
                      className="h-4 w-4 shrink-0 accent-blue-600"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold">
                          {q.prompt}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold capitalize ${difficultyBadge[q.difficulty]}`}
                        >
                          {q.difficulty}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs capitalize text-muted-fg">
                        {q.topic} · {q.type} · {levelLabels[allTags.get(q.id)!.level]} ·{" "}
                        {allTags.get(q.id)!.domains.map((d) => domainLabels[d]).join(", ")}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setPreview(q);
                        previewDialog.current?.showModal();
                      }}
                      className="shrink-0 rounded-lg border border-border-strong px-2.5 py-1 text-xs font-semibold text-subtle hover:border-blue-400 hover:text-blue-600"
                    >
                      Preview
                    </button>
                  </label>
                );
              })}
              {!visible.length && (
                <p className="p-8 text-center text-sm text-muted-fg">
                  No questions match your filters.
                </p>
              )}
            </div>
          </section>

          <aside id="quiz-options" className="animate-fade-up sticky top-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold">Your Quiz</h2>
                <p aria-live="polite" className="mt-0.5 text-xs text-muted">
                  {selected.size ? (
                    `${selected.size} questions`
                  ) : cleared?.length ? (
                    <>
                      Cleared {cleared.length} questions.{" "}
                      <button
                        type="button"
                        onClick={() => {
                          loadSet(cleared);
                          setCleared(null);
                        }}
                        className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Undo
                      </button>
                    </>
                  ) : (
                    "No questions selected yet"
                  )}
                </p>
              </div>
              {selected.size > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-400"
                >
                  Clear all
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setPresetQuery("");
                setPresetCategory("all");
                setPicked([]);
                presetDialog.current?.showModal();
                presetSearch.current?.focus();
              }}
              className="rounded-lg border border-border-strong bg-card px-3 py-2 text-left text-sm font-semibold hover:border-blue-400 hover:text-blue-600"
            >
              Start from presets…
            </button>

            <dialog
              ref={presetDialog}
              closedby="any"
              aria-labelledby="preset-title"
              className="mx-auto mt-[3vh] max-h-[94vh] w-[min(80rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm open:flex open:animate-pop"
            >
              <div className="px-6 pt-6 sm:px-8 sm:pt-8">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h2 id="preset-title" className="text-xl font-bold">Quiz presets</h2>
                    <p className="text-sm text-muted">
                      Pick one or more. Their questions are combined, each one once.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => presetDialog.current?.close()}
                    className="grid h-8 w-8 place-items-center rounded-full text-muted-fg hover:bg-background"
                  >
                    ×
                  </button>
                </div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <label htmlFor="preset-search" className="sr-only">
                    Search presets
                  </label>
                  <input
                    id="preset-search"
                    ref={presetSearch}
                    type="search"
                    value={presetQuery}
                    onChange={(e) => setPresetQuery(e.target.value)}
                    placeholder="Search, e.g. senior, react"
                    className="min-w-0 flex-1 rounded-lg border border-border-strong bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-fg focus:border-blue-400"
                  />
                  <span aria-live="polite" className="text-xs text-muted-fg">
                    {shownPresets.length} of {quizPresets.length}
                  </span>
                </div>
                <div role="group" aria-label="Category" className="-mx-6 mb-4 flex gap-1.5 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  {(["all", ...presetCategories] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={presetCategory === c}
                      onClick={() => setPresetCategory(c)}
                      className={`shrink-0 whitespace-nowrap ${filterPillClass(presetCategory === c).replace(" capitalize", "")}`}
                    >
                      {c === "all" ? "All" : c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 sm:px-8">
                {shownPresets.length === 0 && (
                  <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
                    No preset matches{presetQuery ? ` “${presetQuery}”` : ""}
                    {presetCategory !== "all" ? ` in ${presetCategory}` : ""}.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setPresetQuery("");
                        setPresetCategory("all");
                        presetSearch.current?.focus();
                      }}
                      className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Show all presets
                    </button>
                  </p>
                )}
                {presetCategories.map((cat) => {
                  const inCat = shownPresets.filter((p) => p.category === cat);
                  if (inCat.length === 0) return null;
                  return (
                    <section key={cat} aria-labelledby={`cat-${cat}`} className="mb-6 last:mb-0">
                      <h3 id={`cat-${cat}`} className="mb-2 text-sm font-bold text-subtle">
                        {cat}
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {inCat.map((p) => {
                          const on = picked.includes(p.name);
                          return (
                            <button
                              key={p.name}
                              type="button"
                              aria-pressed={on}
                              onClick={() => togglePicked(p.name)}
                              className={`relative flex flex-col items-start rounded-xl border p-4 pr-10 text-left transition-colors ${
                                on
                                  ? "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500"
                                  : "border-border hover:border-blue-400"
                              }`}
                            >
                              <span
                                aria-hidden
                                className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded border text-xs font-bold ${
                                  on ? "border-blue-600 bg-blue-600 text-white" : "border-border-strong"
                                }`}
                              >
                                {on ? "✓" : ""}
                              </span>
                              <span className="block font-semibold">{p.name}</span>
                              <span className="mt-1 block text-sm text-muted">{p.description}</span>
                              <span className="mt-2 block text-xs text-muted-fg">
                                {p.ids.length} questions
                                {p.suggestedMinutes ? ` · ~${p.suggestedMinutes} min` : ""}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-6 py-4 sm:px-8">
                <p aria-live="polite" className="text-sm text-muted">
                  {picked.length === 0 ? (
                    "No presets picked yet."
                  ) : (
                    <>
                      <span className="font-semibold text-foreground">
                        {picked.length} {picked.length === 1 ? "preset" : "presets"} · {combined.ids.length} questions
                      </span>
                      {combined.overlap > 0 && ` (${combined.overlap} duplicates dropped)`}{" "}
                      <button
                        type="button"
                        onClick={() => setPicked([])}
                        className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        Clear
                      </button>
                    </>
                  )}
                </p>
                <div className="flex gap-2">
                  {selected.size > 0 && (
                    <button
                      type="button"
                      disabled={picked.length === 0}
                      onClick={() => applyPicked(true)}
                      className="rounded-lg border border-border-strong px-3 py-2 text-sm font-semibold hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Add to my {selected.size}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={picked.length === 0}
                    onClick={() => applyPicked(false)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {selected.size > 0 ? "Replace selection" : "Use questions"}
                  </button>
                </div>
              </div>
            </dialog>

            <dialog
              ref={previewDialog}
              closedby="any"
              className="m-auto w-[min(40rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-2xl backdrop:bg-slate-900/40 open:animate-pop"
            >
              {preview && (
                <div className="p-6">
                  <div className="flex justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase text-muted-fg">
                        {preview.topic} · {preview.type}
                      </span>
                      <div className="mt-1">
                        {preview.illustration ? (
                          <QuizIllustration
                            illustration={preview.illustration}
                          />
                        ) : null}
                        <QuizPrompt prompt={preview.prompt} />
                      </div>
                      {preview.explanation && (
                        <p className="mt-3 text-sm text-subtle">
                          {preview.explanation}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => previewDialog.current?.close()}
                      className="grid h-8 w-8 place-items-center rounded-full text-muted-fg hover:bg-background"
                    >
                      ×
                    </button>
                  </div>
                  <div className="mt-5 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => previewDialog.current?.close()}
                      className="rounded-lg border border-border-strong px-4 py-2 text-sm font-bold"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!selected.has(preview.id)) toggle(preview.id);
                        previewDialog.current?.close();
                      }}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white"
                    >
                      Add to quiz
                    </button>
                  </div>
                </div>
              )}
            </dialog>

            {selectedQuestions.length > 0 && (
              <div className="flex max-h-56 flex-col gap-1 overflow-y-auto">
                {selectedQuestions.map((q, i) => (
                  <div
                    key={q.id}
                    className="flex items-center gap-2 rounded-lg bg-card-muted py-1.5 pl-3 pr-1.5 text-sm"
                  >
                    <span className="w-4 text-xs text-muted-fg">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {q.prompt}
                    </span>
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() => toggle(q.id)}
                      className="grid h-6 w-6 place-items-center rounded-full text-muted-fg hover:bg-chip"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <label className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-subtle">Send to</span>
                <select
                  value={examiner}
                  onChange={(e) => {
                    setExaminer(e.target.value);
                    setCopied(false);
                  }}
                  className="flex-1 rounded-lg border border-border-strong bg-card px-2 py-1.5 capitalize outline-none focus:border-blue-400"
                >
                  {examinerIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex rounded-lg bg-card-muted p-0.5 text-xs font-bold">
                {(["assessment", "practice"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setCopied(false);
                    }}
                    className={`flex-1 rounded-md px-2 py-1.5 capitalize ${
                      mode === m
                        ? "bg-foreground text-background"
                        : "text-subtle hover:bg-hover"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-fg">
                  Time Attack
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTimeMode("off");
                      setCopied(false);
                    }}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      timeMode === "off"
                        ? "bg-foreground text-background"
                        : "border border-border-strong"
                    }`}
                  >
                    Off
                  </button>
                  {presetMinutes.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setTimeMode("preset");
                        setPresetMin(m);
                        setCopied(false);
                      }}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        timeMode === "preset" && presetMin === m
                          ? "bg-blue-600 text-white"
                          : "border border-border-strong"
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setTimeMode("custom");
                      setCopied(false);
                    }}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      timeMode === "custom"
                        ? "bg-blue-600 text-white"
                        : "border border-border-strong"
                    }`}
                  >
                    Custom
                  </button>
                </div>
                {timeMode === "custom" && (
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={customMin}
                    onChange={(e) => {
                      setCustomMin(clampMinutes(Number(e.target.value)));
                      setCopied(false);
                    }}
                    className="mt-2 w-full rounded-lg border border-border-strong px-2 py-1.5 text-sm"
                  />
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={shuffle}
                  onChange={(e) => {
                    setShuffle(e.target.checked);
                    setCopied(false);
                  }}
                  className="h-4 w-4 accent-blue-600"
                />
                <span className="font-semibold text-subtle">
                  Shuffle question order
                </span>
              </label>

              {link && (
                <code className="truncate rounded-lg bg-background px-3 py-2 text-[11px]">
                  {link}
                </code>
              )}
              <button
                type="button"
                disabled={!link}
                onClick={async () => {
                  await navigator.clipboard.writeText(link);
                  setCopied(true);
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-border-strong"
              >
                {copied ? "Copied!" : "Copy quiz link"}
              </button>
              <div className="flex gap-2">
                <a
                  href={link || undefined}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!link}
                  className={`flex-1 rounded-lg border px-3 py-1.5 text-center text-sm font-bold ${
                    link
                      ? "border-border-strong hover:bg-hover"
                      : "pointer-events-none border-border text-muted-fg"
                  }`}
                >
                  Preview
                </a>
                <button
                  type="button"
                  disabled={!selected.size}
                  onClick={clearAll}
                  className="flex-1 rounded-lg border border-border-strong px-3 py-1.5 text-sm font-bold disabled:text-muted-fg"
                >
                  Clear
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {ids.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 lg:hidden">
          <span className="text-sm font-semibold">{ids.length} selected</span>
          <span className="flex gap-2">
            <a href="#quiz-options" className="rounded-lg border border-border-strong px-3 py-2 text-sm font-semibold">
              Options
            </a>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(link);
                setCopied(true);
              }}
              className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white"
            >
              {copied ? "Copied!" : "Copy link"}
            </button>
          </span>
        </div>
      )}
    </main>
  );
}
