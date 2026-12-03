"use client";

import { useEffect } from "react";
import { useSettings } from "@/lib/use-settings";

/** Mirrors display settings onto <html> so plain CSS can react to them. */
export function SettingsApplier() {
  const { settings } = useSettings();
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.textSize = settings.textSize;
    el.dataset.reduceMotion = String(settings.reduceMotion);
  }, [settings.textSize, settings.reduceMotion]);
  return null;
}
