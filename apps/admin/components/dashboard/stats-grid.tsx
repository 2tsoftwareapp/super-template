"use client";

import { AlertTriangle, Bell, FolderOpen, ListChecks, Users } from "lucide-react";

import type { OverviewStatsContract } from "@lean/next-bff/contracts";
import { StatCard } from "./stat-card";

function readStatValue(
  stats: OverviewStatsContract | null,
  key: keyof OverviewStatsContract,
): number | null {
  return stats ? stats[key] : null;
}

export function StatsGrid({ stats }: { stats: OverviewStatsContract | null }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <StatCard
        href="/users"
        icon={Users}
        title="Users"
        value={readStatValue(stats, "users")}
        hint="Registered accounts"
      />
      <StatCard
        href="/jobs?status=PENDING"
        icon={ListChecks}
        title="Pending jobs"
        value={readStatValue(stats, "jobsPending")}
        hint="Waiting in the queue"
      />
      <StatCard
        href="/jobs?status=FAILED"
        icon={AlertTriangle}
        title="Failed jobs"
        value={readStatValue(stats, "jobsFailed")}
        hint="Need a retry or fix"
        tone={readStatValue(stats, "jobsFailed") ? "danger" : "default"}
      />
      <StatCard
        href="/files"
        icon={FolderOpen}
        title="Files"
        value={readStatValue(stats, "files")}
        hint="Stored uploads"
      />
      <StatCard
        href="/notifications"
        icon={Bell}
        title="Unread"
        value={readStatValue(stats, "unread")}
        hint="Notifications in your inbox"
        tone={readStatValue(stats, "unread") ? "warning" : "default"}
      />
    </div>
  );
}
