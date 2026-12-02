"use client";
import { useEffect, useRef, useState } from "react";
import {
  readStoredClock,
  remainingSeconds,
  timeAttackStorageKey,
  type StoredClock,
} from "@/lib/time-attack";

/**
 * Countdown whose start time lives in localStorage, so a refresh or a new tab
 * resumes it. `sessionId` must not include the time limit (see readStoredClock).
 * When limitSeconds is null, timer is disabled.
 *
 * ponytail: a clock left in localStorage by an earlier candidate on a shared
 * machine is resumed (often already expired); "Reset all"/"Retake" clear it.
 * A server-issued start time is the upgrade path if that matters.
 */
export function useTimeAttack(
  limitSeconds: number | null,
  sessionId: string
): {
  remaining: number | null;
  frozen: boolean;
  elapsed: number | null;
  resetTimer: () => void;
} {
  const clockRef = useRef<StoredClock | null>(null);
  const [remaining, setRemaining] = useState<number | null>(limitSeconds);
  const [epoch, setEpoch] = useState(0);

  useEffect(() => {
    if (limitSeconds == null) {
      clockRef.current = null;
      return;
    }
    const clock = readStoredClock(localStorage, sessionId);
    clockRef.current = clock;

    const tick = () => {
      setRemaining(remainingSeconds(clock.startedAt, limitSeconds));
    };
    // Defer first paint sync so we don't setState synchronously in the effect body.
    const immediate = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 250);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, [limitSeconds, sessionId, epoch]);

  function resetTimer() {
    if (limitSeconds == null) return;
    localStorage.removeItem(timeAttackStorageKey(sessionId));
    setRemaining(limitSeconds);
    setEpoch((n) => n + 1);
  }

  const frozen = limitSeconds != null && remaining === 0;
  const elapsed =
    limitSeconds != null && remaining != null
      ? limitSeconds - remaining
      : null;

  return { remaining, frozen, elapsed, resetTimer };
}
