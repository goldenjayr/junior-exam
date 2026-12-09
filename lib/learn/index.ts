import { agenticTrack } from "./tracks/agentic.ts";
import { aiTrack } from "./tracks/ai.ts";
import { dataIntensiveTrack } from "./tracks/data-intensive.ts";
import { renderingTrack } from "./tracks/rendering.ts";
import { systemDesignTrack } from "./tracks/system-design.ts";
import { uiuxTrack } from "./tracks/uiux.ts";
import { javascriptTrack } from "./tracks/javascript.ts";
import { typescriptTrack } from "./tracks/typescript.ts";
import { tailwindTrack } from "./tracks/tailwind.ts";
import { reactTrack } from "./tracks/react.ts";
import { htmlTrack } from "./tracks/html.ts";
import { cssTrack } from "./tracks/css.ts";
import { nodejsTrack } from "./tracks/nodejs.ts";
import { postgresqlTrack } from "./tracks/postgresql.ts";
import { supabaseTrack } from "./tracks/supabase.ts";
import { prismaTrack } from "./tracks/prisma.ts";
import { pythonTrack } from "./tracks/python.ts";
import { architectureMoreTrack } from "./tracks/architecture-more.ts";
import { nextjsTrack } from "./tracks/nextjs.ts";
import { devopsTrack } from "./tracks/devops.ts";
import { cloudTrack } from "./tracks/cloud.ts";
import { engineeringTrack } from "./tracks/engineering.ts";
import { agenticMoreTrack } from "./tracks/agentic-more.ts";
import { aiMoreTrack } from "./tracks/ai-more.ts";
import type { Lesson, Track } from "./types.ts";

export type { Lesson, Track };

export const tracks: Track[] = [
  agenticTrack,
  renderingTrack,
  systemDesignTrack,
  dataIntensiveTrack,
  uiuxTrack,
  aiTrack,
  javascriptTrack,
  typescriptTrack,
  tailwindTrack,
  reactTrack,
  htmlTrack,
  cssTrack,
  nodejsTrack,
  postgresqlTrack,
  prismaTrack,
  supabaseTrack,
  pythonTrack,
  architectureMoreTrack,
  nextjsTrack,
  devopsTrack,
  cloudTrack,
  engineeringTrack,
  agenticMoreTrack,
  aiMoreTrack,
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
