"use client";

import { useId, useState, type ReactNode } from "react";
import { TagChips } from "@/components/tags/TagChips";
import { tagModes, textSizes, type TagMode, type TextSize } from "@/lib/settings";
import { levelLabels, levels, type Level, type Tags } from "@/lib/tags";
import { useSettings } from "@/lib/use-settings";

const tagModeLabels: Record<TagMode, string> = { never: "Never", after: "After answering", always: "Always" };
const textSizeLabels: Record<TextSize, string> = { sm: "Small", md: "Default", lg: "Large" };

const sample: Tags = {
  level: "senior",
  skill: "spot-the-flaw",
  domains: ["security", "authn-authz"],
  audience: "general",
  keywords: [],
};

function Row({
  label, hint, id, children, inline = false,
}: {
  label: string;
  hint: string;
  id: string;
  children: ReactNode;
  /** Switch rows: control stays on the right at every width and the whole row toggles it. */
  inline?: boolean;
}) {
  const text = (
    <div className="min-w-0 flex-1">
      <p id={id} className="text-sm font-semibold">
        {label}
      </p>
      <p className="mt-0.5 max-w-prose text-sm text-pretty text-muted">{hint}</p>
    </div>
  );
  if (inline)
    return (
      <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-4">
        {text}
        <span className="shrink-0">{children}</span>
      </label>
    );
  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      {text}
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Switch({ on, onChange, labelledBy }: { on: boolean; onChange: (v: boolean) => void; labelledBy: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        on ? "border-accent bg-accent" : "border-border-strong bg-card-muted"
      }`}
    >
      <span
        aria-hidden
        className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-background shadow-sm transition-transform ${
          on ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

function Segmented<T extends string>({
  name, value, options, labels, onChange, label,
}: {
  name: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-border-strong bg-card-muted p-0.5">
      {options.map((o) => (
        <label
          key={o}
          className="cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-subtle transition-colors has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={o}
            checked={value === o}
            onChange={() => onChange(o)}
            className="sr-only"
          />
          {labels[o]}
        </label>
      ))}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-2 text-sm font-bold text-muted">{title}</h2>
      <div className="divide-y divide-border rounded-2xl border border-border bg-card">{children}</div>
    </section>
  );
}

export function SettingsForm() {
  const { settings: s, update, reset } = useSettings();
  const uid = useId();
  const [resetNote, setResetNote] = useState(false);
  const id = (k: string) => `${uid}-${k}`;

  return (
    <div>
      <Panel title="Tags">
        <Row id={id("mode")} label="Show tags" hint="Tags say what a question trains. In an assessment they stay hidden until you've answered, so they can't hint at the answer.">
          <Segmented name={id("mode")} label="Show tags" value={s.tagMode} options={tagModes} labels={tagModeLabels} onChange={(tagMode) => update({ tagMode })} />
        </Row>
        <Row inline id={id("level")} label="Level tag" hint="Who should know it: junior, mid, senior or lead. Separate from how hard the question is.">
          <Switch on={s.tagGroups.level} labelledBy={id("level")} onChange={(v) => update({ tagGroups: { ...s.tagGroups, level: v } })} />
        </Row>
        <Row inline id={id("domain")} label="Domain tags" hint="The area: security, testing, data, and so on.">
          <Switch on={s.tagGroups.domain} labelledBy={id("domain")} onChange={(v) => update({ tagGroups: { ...s.tagGroups, domain: v } })} />
        </Row>
        <Row inline id={id("skill")} label="Skill tag" hint="What it trains: a concept, a trade-off, spotting a flaw.">
          <Switch on={s.tagGroups.skill} labelledBy={id("skill")} onChange={(v) => update({ tagGroups: { ...s.tagGroups, skill: v } })} />
        </Row>
        <div className="px-4 py-4">
          <p className="text-sm font-semibold">Preview</p>
          <div className="mt-2 min-h-7">{s.tagMode !== "never" && <TagChips tags={sample} visible />}</div>
          <p className="mt-2 text-sm text-pretty text-muted">
            {s.tagMode === "always"
              ? "In practice, tags show on every question. In an assessment they still wait until you've answered."
              : s.tagMode === "after"
                ? "Tags appear once you've checked your answer."
                : "Tags are off."}
          </p>
          {s.tagMode !== "never" && (
            <p className="mt-1 text-sm text-muted">
              {[
                s.tagGroups.level && "Filled is level",
                s.tagGroups.domain && "outlined is domain",
                s.tagGroups.skill && "dashed is skill",
              ]
                .filter(Boolean)
                .join(", ")}
              .
            </p>
          )}
        </div>
      </Panel>

      <Panel title="Learning">
        <Row id={id("my")} label="Your level" hint="Learn can show only the lessons at your level.">
          <select
            aria-labelledby={id("my")}
            value={s.myLevel ?? ""}
            onChange={(e) => update({ myLevel: (e.target.value || null) as Level | null })}
            className="rounded-lg border border-border-strong bg-card px-3 py-1.5 text-sm"
          >
            <option value="">Not set</option>
            {levels.map((l) => (
              <option key={l} value={l}>
                {levelLabels[l]}
              </option>
            ))}
          </select>
        </Row>
      </Panel>

      <Panel title="Display">
        <Row inline id={id("diagrams")} label="Diagrams" hint="Teaching diagrams under questions and in lessons. Turn off for a plainer, faster page.">
          <Switch on={s.diagrams} labelledBy={id("diagrams")} onChange={(diagrams) => update({ diagrams })} />
        </Row>
        <Row inline id={id("motion")} label="Reduce motion" hint="Turns off animations. Your system's reduce-motion setting is always respected too.">
          <Switch on={s.reduceMotion} labelledBy={id("motion")} onChange={(reduceMotion) => update({ reduceMotion })} />
        </Row>
        <Row id={id("size")} label="Text size" hint="Scales the whole interface, not only body text.">
          <Segmented name={id("size")} label="Text size" value={s.textSize} options={textSizes} labels={textSizeLabels} onChange={(textSize) => update({ textSize })} />
        </Row>
      </Panel>

      <div className="mt-8 flex items-center justify-between gap-4">
        <p role="status" className="text-sm text-muted">
          {resetNote ? "Settings reset to defaults." : "Saved in this browser only."}
        </p>
        <button
          type="button"
          onClick={() => {
            reset();
            setResetNote(true);
            setTimeout(() => setResetNote(false), 2500);
          }}
          className="rounded-xl border border-border-strong px-4 py-2 text-sm font-semibold hover:bg-hover"
        >
          Reset to defaults
        </button>
      </div>
    </div>
  );
}
