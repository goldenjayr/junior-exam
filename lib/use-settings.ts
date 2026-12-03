"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, SETTINGS_KEY, parseSettings, type Settings } from "./settings.ts";

// ponytail: per-device in localStorage; move to the profile when the platform gets accounts.
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Settings } = { raw: null, value: DEFAULT_SETTINGS };

function read(): Settings {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SETTINGS_KEY);
  } catch {
    return DEFAULT_SETTINGS;
  }
  if (raw !== cache.raw) cache = { raw, value: raw === null ? DEFAULT_SETTINGS : parseSettings(raw) };
  return cache.value;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

export function useSettings() {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULT_SETTINGS);
  const update = (patch: Partial<Settings>) => {
    const next = parseSettings(JSON.stringify({ ...settings, ...patch }));
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((fn) => fn());
  };
  const reset = () => {
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {}
    listeners.forEach((fn) => fn());
  };
  return { settings, update, reset };
}
