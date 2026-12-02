"use client";

import { useState } from "react";
import type { SoftDimension, ValidationResult } from "@/lib/system-design/types";

const labels: Record<SoftDimension, string> = {
  scalability: "Scalability",
  reliability: "Reliability",
  faultTolerance: "Fault Tolerance",
  latency: "Latency",
  costEfficiency: "Cost Efficiency",
  tradeoffs: "Trade-offs",
};

export default function ValidatorPanel({
  result,
  validating,
  onValidate,
  onSubmit,
  canSubmit,
  submitting,
  applicantName,
  onApplicantNameChange,
  copyActions = [],
  submitted,
}: {
  result: ValidationResult | null;
  validating: boolean;
  onValidate: () => void;
  onSubmit?: () => void;
  canSubmit?: boolean;
  submitting?: boolean;
  applicantName?: string;
  onApplicantNameChange?: (name: string) => void;
  /** Clipboard actions, e.g. markdown report or an AI review prompt. */
  copyActions?: { label: string; text: () => string }[];
  submitted?: boolean;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  async function handleCopy(label: string, text: () => string) {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(label);
    } catch {
      setCopied(`${label}:failed`);
    }
    window.setTimeout(() => setCopied(null), 1800);
  }

  return (
    <section className="flex shrink-0 flex-col border-t border-border bg-card p-4">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
        Validate design
      </p>
      <p className="mt-1 text-xs text-muted">
        Hard requirements must pass. Soft score reflects architecture quality.
      </p>

      <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto">
        {(Object.keys(labels) as SoftDimension[]).map((dim) => {
          const score =
            result?.dimensions.find((d) => d.dimension === dim)?.score ?? null;
          const filled = score == null ? 0 : Math.round(score * 4);
          const tip = result?.dimensions.find((d) => d.dimension === dim)?.tip;
          return (
            <li key={dim} className="text-xs">
             <div className="flex items-center justify-between gap-2">
              <span>{labels[dim]}</span>
              <span
                className="flex gap-0.5"
                aria-label={`${labels[dim]} ${filled}/4`}
              >
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-full ${
                      score == null
                        ? "border border-border"
                        : i < filled
                          ? "bg-emerald-500"
                          : "border border-border"
                    }`}
                  />
                ))}
              </span>
             </div>
             {tip && <p className="mt-0.5 text-[11px] leading-snug text-muted">↳ {tip}</p>}
            </li>
          );
        })}
      </ul>

      {result && (
        <div className="mt-3 rounded-xl border border-border bg-background p-3 text-xs">
          <p>
            Hard:{" "}
            <span className="font-bold">
              {result.hardPassed}/{result.hardTotal}
            </span>
            {result.hardPassed === result.hardTotal && (
              <span className="ml-2 font-bold text-emerald-600">Complete</span>
            )}
          </p>
          <p className="mt-1">
            Soft score: <span className="font-bold">{result.softScore}</span>
          </p>
        </div>
      )}

      <div className="mt-3 space-y-2">
        {canSubmit && onApplicantNameChange && (
          <input
            value={applicantName ?? ""}
            onChange={(e) => onApplicantNameChange(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-cyan-500"
          />
        )}
        <button
          type="button"
          onClick={onValidate}
          disabled={validating}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold hover:bg-hover disabled:opacity-60"
        >
          ▶ Run Validation
        </button>
        {copyActions.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {copyActions.map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => handleCopy(a.label, a.text)}
                className="rounded-xl border border-border px-2 py-2 text-xs font-semibold hover:bg-hover"
              >
                {copied === a.label ? "Copied ✓" : copied === `${a.label}:failed` ? "Copy failed" : a.label}
              </button>
            ))}
          </div>
        )}
        {canSubmit && onSubmit && (
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting || submitted}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-60"
          >
            {submitted ? "✓ Submitted" : submitting ? "Submitting…" : "✈ Submit Design"}
          </button>
        )}
      </div>
    </section>
  );
}
