"use client";

import { useSettings } from "@/lib/use-settings";
import { domainLabels, levelLabels, skillLabels, type Tags } from "@/lib/tags";

type Kind = "level" | "domain" | "skill";

/**
 * Shape carries the meaning as well as the label: level = filled, domain = outlined,
 * skill = dashed. Screen readers get the kind as a hidden prefix. `visible` overrides the
 * user's "show tags" setting (e.g. quiz rules). `reserve` keeps the row's height while
 * hidden so the page doesn't jump when tags appear.
 */
export function TagChips({
  tags,
  visible,
  reserve = false,
  omit = [],
  className = "",
}: {
  tags: Tags;
  visible?: boolean;
  reserve?: boolean;
  omit?: Kind[];
  className?: string;
}) {
  const { settings } = useSettings();
  const g = settings.tagGroups;
  const shows = (k: Kind) => g[k] && !omit.includes(k);
  const any = settings.tagMode !== "never" && (shows("level") || shows("domain") || shows("skill"));
  if (!(visible ?? settings.tagMode !== "never") || !any) {
    return reserve && any ? <div aria-hidden className={`min-h-6 ${className}`} /> : null;
  }
  const base = "rounded-full px-2.5 py-0.5 text-xs font-semibold";
  const chips: { key: string; kind: string; label: string; title: string; cls: string }[] = [];
  if (shows("level"))
    chips.push({
      key: "level", kind: "Level", label: `${levelLabels[tags.level]} level`,
      title: "Level: who should know this", cls: `${base} bg-foreground/10 text-foreground`,
    });
  if (shows("domain"))
    for (const d of tags.domains)
      chips.push({
        key: d, kind: "Domain", label: domainLabels[d],
        title: "Domain: the area this belongs to", cls: `${base} border border-border-strong text-subtle`,
      });
  if (shows("skill"))
    chips.push({
      key: "skill", kind: "Skill", label: skillLabels[tags.skill],
      title: "Skill: what this trains", cls: `${base} border border-dashed border-border-strong text-subtle`,
    });
  if (tags.audience === "team")
    chips.push({
      key: "team", kind: "Audience", label: "Team only",
      title: "Audience: hidden from candidate links", cls: `${base} bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200`,
    });
  if (!chips.length) return null;
  return (
    <ul aria-label="Tags" className={`flex flex-wrap gap-1.5 ${className}`}>
      {chips.map((c) => (
        <li key={c.key} title={c.title} className={c.cls}>
          <span className="sr-only">{c.kind}: </span>
          {c.label}
        </li>
      ))}
    </ul>
  );
}
