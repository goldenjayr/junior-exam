import type { Metadata } from "next";
import Link from "next/link";
import { SettingsForm } from "@/components/settings/SettingsForm";

export const metadata: Metadata = {
  title: "Settings",
  description: "Choose when tags show, set your level, and tune diagrams, motion and text size.",
};

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-6 py-14">
        <Link href="/" className="text-sm text-muted hover:text-foreground">
          ← Home
        </Link>
        <h1 className="mt-4 text-3xl font-bold">Settings</h1>
        <p className="mt-2 max-w-prose text-pretty text-muted">
          These apply to you, in this browser. Examiners set an assessment&apos;s timer, mode and
          questions in its link, so nothing here changes what a candidate is asked.
        </p>
        <SettingsForm />
      </div>
    </main>
  );
}
