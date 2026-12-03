import Link from "next/link";
import { challenges } from "@/lib/system-design/challenges";
import { TagChips } from "@/components/tags/TagChips";
import { challengeTags } from "@/lib/tags";

const difficultyBadge: Record<string, string> = {
  easy: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
  medium: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300",
  hard: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export default function SystemDesignLobbyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-14">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Drag, connect, and validate architecture.
        </h1>
        <p className="mt-3 max-w-[52ch] text-pretty text-muted">
          Pick a challenge, design on the canvas, and run the smart validator —
          hard requirements plus a soft quality score. Practice anytime, or take
          a timed challenge from your examiner.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link
            href="/admin/system-design"
            className="rounded-xl border border-border px-3 py-2 font-semibold hover:bg-hover"
          >
            Build a challenge link →
          </Link>
          <Link href="/" className="rounded-xl px-3 py-2 text-muted hover:text-foreground">
            ← Home
          </Link>
        </div>

        <section className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-5 text-sm sm:grid-cols-3">
          <div>
            <p className="font-bold">1 · Build</p>
            <p className="mt-1 text-muted">
              Click or drag components. Select a node, then click the next one to add it
              already connected. Undo with ⌘/Ctrl+Z.
            </p>
          </div>
          <div>
            <p className="font-bold">2 · Wire it right</p>
            <p className="mt-1 text-pretty text-muted">
              Arrows show direction. Pick a type:{" "}
              <span className="text-sky-700 dark:text-sky-400">request</span>,{" "}
              <span className="text-amber-700 dark:text-amber-400">async</span>,{" "}
              <span className="text-emerald-700 dark:text-emerald-400">data</span>,{" "}
              <span className="text-violet-600 dark:text-violet-400">observe</span>.
            </p>
          </div>
          <div>
            <p className="font-bold">3 · Validate &amp; review</p>
            <p className="mt-1 text-muted">
              Fix failing requirements, read why each dimension scored low, then copy an AI
              review prompt for a senior-architect critique.
            </p>
          </div>
          <p className="text-xs text-muted sm:col-span-3">
            New to the concepts?{" "}
            <Link href="/learn/system-design" className="font-semibold text-cyan-700 underline-offset-2 hover:underline dark:text-cyan-400">
              Learn caching, queues, scaling, and idempotency first →
            </Link>
          </p>
        </section>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {challenges.map((c) => (
            <li key={c.id}>
              <Link
                href={`/system-design/play?c=${c.id}&mode=practice`}
                className="group block h-full rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold group-hover:text-cyan-700 dark:group-hover:text-cyan-400">
                    {c.title}
                  </h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${difficultyBadge[c.difficulty]}`}
                  >
                    {c.difficulty}
                  </span>
                </div>
                <p className="mt-2 text-sm text-pretty text-muted">{c.blurb}</p>
                <TagChips
                  tags={{ ...challengeTags(c), domains: challengeTags(c).domains.filter((d) => d !== "architecture") }}
                  omit={["skill"]}
                  className="mt-3"
                />
                <p className="mt-4 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                  Start practice →
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
