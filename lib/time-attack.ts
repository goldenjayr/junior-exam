export function parseTimeLimit(raw: string | null): number | null {
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) return null;
  return n;
}

export function clampMinutes(m: number): number {
  if (!Number.isFinite(m)) return 1;
  return Math.min(180, Math.max(1, Math.round(m)));
}

export function minutesToSeconds(m: number): number {
  return clampMinutes(m) * 60;
}

export function remainingSeconds(
  startedAtMs: number,
  limitSeconds: number,
  nowMs: number = Date.now()
): number {
  const elapsed = Math.floor((nowMs - startedAtMs) / 1000);
  return Math.max(0, limitSeconds - elapsed);
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function timeAttackStorageKey(sessionId: string): string {
  return `time-attack:${sessionId}`;
}

export type StoredClock = {
  startedAt: number;
};

/**
 * Returns the stored start time for `sessionId`, creating it on first read.
 * The limit is deliberately not part of the key or the check: remaining time
 * is recomputed from the URL's limit, so editing `t` can't restart the clock.
 */
export function readStoredClock(
  storage: Storage,
  sessionId: string,
  nowMs: number = Date.now()
): StoredClock {
  const key = timeAttackStorageKey(sessionId);
  try {
    const raw = storage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredClock> | null;
      if (
        parsed &&
        typeof parsed.startedAt === "number" &&
        Number.isFinite(parsed.startedAt)
      ) {
        return { startedAt: parsed.startedAt };
      }
    }
  } catch {
    /* ignore */
  }
  const fresh = { startedAt: nowMs };
  try {
    storage.setItem(key, JSON.stringify(fresh));
  } catch {
    /* ignore — clock still runs for this page load */
  }
  return fresh;
}
