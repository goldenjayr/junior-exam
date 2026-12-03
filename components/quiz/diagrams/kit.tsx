"use client";

import { createContext, useContext, useId, type ReactNode } from "react";

/**
 * Tiny SVG kit for teaching diagrams (400-wide viewBox). Meaning is always
 * carried by text, never colour alone. Conventions: violet = the thing to
 * notice; dashed red = failure/bad path; dashed neutral or violet = a boundary
 * or something deferred (streamed, reserved, dropped).
 */
export type Tone = "base" | "focus" | "good" | "bad" | "muted";

const boxTone: Record<Tone, string> = {
  base: "fill-card stroke-border-strong",
  focus: "fill-violet-500/15 stroke-violet-500",
  good: "fill-emerald-500/10 stroke-emerald-600 dark:stroke-emerald-400",
  bad: "fill-red-500/10 stroke-red-500",
  muted: "fill-card-muted stroke-border",
};

const lineTone: Record<Tone, string> = {
  base: "stroke-foreground",
  focus: "stroke-violet-500",
  good: "stroke-emerald-600 dark:stroke-emerald-400",
  bad: "stroke-red-500",
  muted: "stroke-subtle",
};

const headTone: Record<Tone, string> = {
  base: "fill-foreground",
  focus: "fill-violet-500",
  good: "fill-emerald-600 dark:fill-emerald-400",
  bad: "fill-red-500",
  muted: "fill-subtle",
};

const Ctx = createContext("d");

export function Diagram({
  height,
  className,
  children,
}: {
  height: number;
  className?: string;
  children: ReactNode;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox={`0 0 400 ${height}`} role="img" aria-hidden="true" className={className}>
      <defs>
        {(Object.keys(headTone) as Tone[]).map((t) => (
          <g key={t}>
            <marker id={`${id}-${t}`} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0,0 L6,3 L0,6 Z" className={headTone[t]} />
            </marker>
            <marker id={`${id}-${t}-lg`} markerWidth="15" markerHeight="15" refX="12" refY="7" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0,0 L14,7 L0,14 Z" className={headTone[t]} />
            </marker>
          </g>
        ))}
      </defs>
      <Ctx.Provider value={id}>{children}</Ctx.Provider>
    </svg>
  );
}

export function Box({
  x,
  y,
  w,
  h,
  label,
  sub,
  tone = "base",
  dashed,
  size = 13,
  subSize = 11,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
  dashed?: boolean;
  size?: number;
  subSize?: number;
}) {
  const cy = y + h / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        className={boxTone[tone]}
        strokeWidth={tone === "focus" ? 2 : 1.5}
        strokeDasharray={dashed || tone === "bad" ? "5 4" : undefined}
      />
      {label != null && (
        <Text x={x + w / 2} y={sub ? cy - 2 : cy + size * 0.35} size={size} weight={700}>
          {label}
        </Text>
      )}
      {sub != null && (
        <Text x={x + w / 2} y={cy + 13} size={subSize} weight={600} tone="subtle">
          {sub}
        </Text>
      )}
    </g>
  );
}

export function Text({
  x,
  y,
  children,
  size = 12,
  weight = 600,
  tone = "fg",
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  weight?: number;
  tone?: "fg" | "subtle" | "bad" | "good" | "focus" | "white";
  anchor?: "start" | "middle" | "end";
}) {
  const cls = {
    fg: "fill-foreground",
    subtle: "fill-subtle",
    bad: "fill-red-700 dark:fill-red-400",
    good: "fill-emerald-800 dark:fill-emerald-400",
    focus: "fill-violet-600 dark:fill-violet-400",
    white: "fill-white",
  }[tone];
  return (
    <text x={x} y={y} textAnchor={anchor} className={cls} style={{ fontSize: size, fontWeight: weight }}>
      {children}
    </text>
  );
}

/** Straight or elbow/curved arrow; `via` adds a quadratic control point. */
export function Arrow({
  from,
  to,
  via,
  tone = "base",
  dashed,
  label,
  labelAt,
  width = 1.75,
}: {
  from: [number, number];
  to: [number, number];
  via?: [number, number];
  tone?: Tone;
  dashed?: boolean;
  /** Stroke width; use it to show volume (a heavier line carries more traffic). */
  width?: number;
  label?: ReactNode;
  labelAt?: [number, number];
}) {
  const id = useContext(Ctx);
  const d = via
    ? `M${from[0]},${from[1]} Q${via[0]},${via[1]} ${to[0]},${to[1]}`
    : `M${from[0]},${from[1]} L${to[0]},${to[1]}`;
  const [lx, ly] = labelAt ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 6];
  return (
    <g>
      <path
        d={d}
        fill="none"
        className={lineTone[tone]}
        strokeWidth={width}
        strokeDasharray={dashed || tone === "bad" ? "5 4" : undefined}
        markerEnd={`url(#${id}-${tone}${width > 3 ? "-lg" : ""})`}
      />
      {label != null && (
        <Text x={lx} y={ly} size={12} tone={tone === "bad" ? "bad" : tone === "good" ? "good" : "subtle"}>
          {label}
        </Text>
      )}
    </g>
  );
}

/** Label shown in place of the real one when a diagram must not spoil the answer. */
export const blank = (on: boolean | undefined, label: string, n?: number) =>
  on ? (n != null ? String(n) : "?") : label;
