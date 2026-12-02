"use client";

import { useState } from "react";

export function CopyBrief({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className="relative rounded-2xl border border-border bg-card-muted">
      <button
        type="button"
        onClick={copy}
        className="absolute right-3 top-3 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold hover:bg-hover"
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
      <pre className="whitespace-pre-wrap break-words p-5 pr-20 font-mono text-[13px] leading-relaxed">{text}</pre>
      <span className="sr-only" aria-live="polite">
        {copied ? "Brief copied to clipboard" : ""}
      </span>
    </div>
  );
}
