"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitcher } from "./theme-switcher";

/** Single app-wide theme control — footer mount, Geist placement rule. */
export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/playground" || pathname?.startsWith("/system-design/play")) {
    return null;
  }

  return (
    <footer className="mt-auto border-t border-border bg-card/60">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <p className="text-xs text-muted">Junior Technical Assessment</p>
        <div className="flex items-center gap-4">
          <Link href="/settings" className="text-xs font-medium text-muted hover:text-foreground">
            Settings
          </Link>
          <ThemeSwitcher small />
        </div>
      </div>
    </footer>
  );
}
