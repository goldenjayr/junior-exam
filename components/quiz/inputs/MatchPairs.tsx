"use client";
import GlossaryText from "@/components/glossary/GlossaryText";
import { useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import type { AnswerValue, Labeled } from "@/lib/quiz/types";

const spring = { type: "spring", stiffness: 480, damping: 30 } as const;

/** The slot (left id) under a screen point, ignoring the dragged chip itself. */
function slotAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const id = (el as HTMLElement).closest<HTMLElement>("[data-slot]")?.dataset.slot;
    if (id) return id;
  }
  return null;
}

export default function MatchPairs({
  left,
  right,
  value,
  onChange,
  disabled,
}: {
  left: Labeled[];
  right: Labeled[];
  value: AnswerValue | null;
  onChange: (v: AnswerValue) => void;
  disabled?: boolean;
}) {
  const pairs = value?.type === "match" ? value.pairs : {};
  const rightById = Object.fromEntries(right.map((r) => [r.id, r]));
  // Tap-to-place fallback (touch, keyboard): pick a chip, then a slot.
  const [picked, setPicked] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const used = new Set(Object.values(pairs));

  function place(leftId: string, rightId: string | null) {
    if (disabled) return;
    const next = { ...pairs };
    if (rightId) next[leftId] = rightId;
    else delete next[leftId];
    onChange({ type: "match", pairs: next });
  }

  function onDrag(_: unknown, info: PanInfo) {
    setHover(slotAt(info.point.x - scrollX, info.point.y - scrollY));
  }

  function onDragEnd(rightId: string, fromSlot?: string) {
    return (_: unknown, info: PanInfo) => {
      const target = slotAt(info.point.x - scrollX, info.point.y - scrollY);
      setHover(null);
      if (target && target !== fromSlot) {
        const next = { ...pairs, [target]: rightId };
        if (fromSlot) delete next[fromSlot];
        if (!disabled) onChange({ type: "match", pairs: next });
      } else if (!target && fromSlot) {
        place(fromSlot, null); // dragged out of a slot → clear it
      }
    };
  }

  function chipClass(active: boolean) {
    return `inline-flex select-none items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold shadow-sm transition-colors ${
      active
        ? "border-blue-500 bg-blue-600 text-white"
        : "border-border-strong bg-card hover:border-blue-400"
    } ${disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`;
  }

  return (
    <div className="grid gap-4">
      {/* Answer bank: chips stay available, an answer may fit more than one row. */}
      <div className="rounded-xl border border-dashed border-border-strong bg-card-muted p-3">
        <p className="mb-2 text-xs font-semibold text-subtle">
          {disabled ? "Answers" : "Drag an answer onto a row, or tap one then tap a row"}
        </p>
        <div className="flex flex-wrap gap-2">
          {right.map((r) => (
            <motion.button
              key={r.id}
              type="button"
              disabled={disabled}
              drag={!disabled}
              dragSnapToOrigin
              dragMomentum={false}
              onDrag={onDrag}
              onDragEnd={onDragEnd(r.id)}
              onClick={() => setPicked((p) => (p === r.id ? null : r.id))}
              aria-pressed={picked === r.id}
              whileHover={disabled ? undefined : { scale: 1.04 }}
              whileDrag={{ scale: 1.08, zIndex: 50, boxShadow: "0 14px 30px rgba(15,23,42,.22)" }}
              transition={spring}
              className={`${chipClass(picked === r.id)} ${
                used.has(r.id) && picked !== r.id ? "opacity-60" : ""
              }`}
            >
              <span aria-hidden className="text-muted-fg">⋮⋮</span>
              {r.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        {left.map((l) => {
          const filled = pairs[l.id];
          const isHover = hover === l.id;
          return (
            <div
              key={l.id}
              data-slot={l.id}
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:gap-3"
            >
              <span className="min-w-0 flex-1 text-sm font-semibold">
                <GlossaryText text={l.label} />
              </span>
              <motion.button
                type="button"
                disabled={disabled}
                aria-label={
                  filled
                    ? `${l.label}: matched ${rightById[filled]?.label}. ${picked ? "Replace" : "Clear"}`
                    : `${l.label}: empty${picked ? ", place answer here" : ""}`
                }
                onClick={() => {
                  if (picked) {
                    place(l.id, picked);
                    setPicked(null);
                  } else if (filled) place(l.id, null);
                }}
                animate={{ scale: isHover ? 1.04 : 1 }}
                transition={spring}
                className={`relative flex min-h-11 min-w-40 items-center justify-center rounded-lg border-2 px-2 transition-colors sm:w-48 ${
                  isHover
                    ? "border-blue-500 bg-blue-500/10"
                    : filled
                      ? "border-transparent bg-transparent"
                      : picked
                        ? "border-dashed border-blue-400 bg-blue-500/5"
                        : "border-dashed border-border-strong"
                } ${disabled ? "cursor-default" : "cursor-pointer"}`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filled ? (
                    <motion.span
                      key={filled}
                      drag={!disabled}
                      dragSnapToOrigin
                      dragMomentum={false}
                      onDrag={onDrag}
                      onDragEnd={onDragEnd(filled, l.id)}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      whileDrag={{ scale: 1.08, zIndex: 50, boxShadow: "0 14px 30px rgba(15,23,42,.22)" }}
                      transition={spring}
                      className={chipClass(false)}
                    >
                      {rightById[filled]?.label ?? filled}
                      {!disabled && <span aria-hidden className="text-xs text-muted-fg">✕</span>}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs font-semibold text-muted-fg"
                    >
                      {isHover ? "Drop here" : "Drop answer"}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
