import { agenticTrack } from "./tracks/agentic.ts";
import { aiTrack } from "./tracks/ai.ts";
import { renderingTrack } from "./tracks/rendering.ts";
import { systemDesignTrack } from "./tracks/system-design.ts";
import { uiuxTrack } from "./tracks/uiux.ts";
import type { Lesson, Track } from "./types.ts";

export type { Lesson, Track };

export const tracks: Track[] = [
  agenticTrack,
  renderingTrack,
  systemDesignTrack,
  uiuxTrack,
  aiTrack,
];

export function getTrack(slug: string): Track | undefined {
  return tracks.find((t) => t.slug === slug);
}

export function getLesson(trackSlug: string, lessonSlug: string): Lesson | undefined {
  return getTrack(trackSlug)?.lessons.find((l) => l.slug === lessonSlug);
}

/** Stable id used for progress storage. */
export const lessonKey = (trackSlug: string, lessonSlug: string) => `${trackSlug}/${lessonSlug}`;

/** Practice-mode quiz URL for a set of question ids. */
export const practiceHref = (ids: number[]) => `/quiz?q=${ids.join(",")}&mode=practice`;

export const lessonCount = tracks.reduce((n, t) => n + t.lessons.length, 0);
