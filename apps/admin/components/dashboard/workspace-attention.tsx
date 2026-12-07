import { ArrowUpRight, Bell, CircleAlert, FolderOpen, Users } from "lucide-react";
import Link from "next/link";
import type { OverviewStatsContract } from "@lean/next-bff/contracts";

export function WorkspaceAttention({ stats }: { stats: OverviewStatsContract | null }) {
  return (
    <aside className="space-y-6">
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold">Needs your attention</h2>
          <p className="mt-1 text-xs text-muted-foreground">A focused view of what is waiting.</p>
        </div>
        <div className="divide-y px-5">
          <Link
            href="/jobs?status=FAILED"
            className="flex items-start gap-3 py-5 outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {stats ? `${stats.jobsFailed} failed jobs` : "Failed jobs"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Review errors and retry work that needs another attempt.
              </p>
            </div>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
          <Link
            href="/notifications"
            className="flex items-start gap-3 py-5 outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Bell className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {stats ? `${stats.unread} unread notifications` : "Your inbox"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Catch up with updates in your personal inbox.
              </p>
            </div>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        </div>
      </section>
      <WorkspaceShortcuts />
    </aside>
  );
}

function WorkspaceShortcuts() {
  return (
    <section className="rounded-xl bg-secondary p-5">
      <h2 className="font-semibold">Workspace shortcuts</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        The essentials, one step away.
      </p>
      <div className="mt-4 grid gap-2">
        <Link
          href="/users"
          className="flex items-center gap-3 rounded-lg bg-card p-3 text-sm font-medium hover:bg-card/70 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Users className="size-4 text-primary" />
          Manage people
          <ArrowUpRight className="ml-auto size-4" />
        </Link>
        <Link
          href="/files"
          className="flex items-center gap-3 rounded-lg bg-card p-3 text-sm font-medium hover:bg-card/70 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <FolderOpen className="size-4 text-primary" />
          Browse files
          <ArrowUpRight className="ml-auto size-4" />
        </Link>
      </div>
    </section>
  );
}
