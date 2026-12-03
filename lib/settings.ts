import { levels, type Level } from "./tags.ts";
import type { QuizMode } from "./quiz/types.ts";

export const tagModes = ["never", "after", "always"] as const;
export const textSizes = ["sm", "md", "lg"] as const;
export type TagMode = (typeof tagModes)[number];
export type TextSize = (typeof textSizes)[number];

/** Per-browser preferences. Nothing here is trusted for assessment integrity. */
export type Settings = {
  /** When tags appear on questions. "after" = once the question is answered. */
  tagMode: TagMode;
  tagGroups: { level: boolean; domain: boolean; skill: boolean };
  /** Used to filter and highlight Learn lessons. */
  myLevel: Level | null;
  diagrams: boolean;
  reduceMotion: boolean;
  textSize: TextSize;
};

export const DEFAULT_SETTINGS: Settings = {
  tagMode: "after",
  tagGroups: { level: true, domain: true, skill: false },
  myLevel: null,
  diagrams: true,
  reduceMotion: false,
  textSize: "md",
};

export const SETTINGS_KEY = "settings:v1";

const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);

/** Whitelists every field, so corrupt or hand-edited storage can never break a page. */
export function parseSettings(raw: string | null): Settings {
  let v: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) v = parsed as Record<string, unknown>;
  } catch {}
  const g = (v.tagGroups && typeof v.tagGroups === "object" ? v.tagGroups : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    tagMode: pick(v.tagMode, tagModes, d.tagMode),
    tagGroups: {
      level: bool(g.level, d.tagGroups.level),
      domain: bool(g.domain, d.tagGroups.domain),
      skill: bool(g.skill, d.tagGroups.skill),
    },
    myLevel: levels.includes(v.myLevel as Level) ? (v.myLevel as Level) : null,
    diagrams: bool(v.diagrams, d.diagrams),
    reduceMotion: bool(v.reduceMotion, d.reduceMotion),
    textSize: pick(v.textSize, textSizes, d.textSize),
  };
}

/**
 * Tags can give an answer away (a question tagged "idempotency-key"), so in an
 * assessment they only show once the question is locked, whatever the setting.
 */
export function tagsVisible(mode: QuizMode, setting: TagMode, locked: boolean): boolean {
  if (setting === "never") return false;
  if (mode === "assessment") return locked;
  return setting === "always" || locked;
}
