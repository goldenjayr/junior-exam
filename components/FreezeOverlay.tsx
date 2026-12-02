"use client";
import { useEffect, useId, useRef } from "react";

export default function FreezeOverlay({
  children,
}: {
  children: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // Move focus into the dialog so keyboard/screen-reader users land on it.
  useEffect(() => {
    panel.current?.focus();
  }, []);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-md animate-pop rounded-2xl border border-red-200 bg-card p-6 text-center shadow-2xl outline-none"
      >
        <div className="text-3xl" aria-hidden>
          ⏱
        </div>
        <h2 id={titleId} className="mt-2 text-xl font-extrabold text-foreground">
          Time&apos;s up
        </h2>
        <p className="mt-2 text-sm text-muted">
          Answers are locked. Enter your name and submit results.
        </p>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
