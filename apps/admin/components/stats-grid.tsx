"use client";

import { AlertTriangle, Bell, FolderOpen, ListChecks, Users } from "lucide-react";

import { StatCard } from "@/components/stat-card";

export interface Stats {
  users: number | null;
  files: number | null;
  unread: number | null;
  jobsPending: number | null;
  jobsFailed: number | null;
}

export function StatsGrid({ stats }: { stats: Stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        href="/users"
        icon={Users}
        title="Users"
        value={stats.users}
        hint="Registered accounts"
      />
      <StatCard
        href="/jobs?status=PENDING"
        icon={ListChecks}
        title="Pending jobs"
        value={stats.jobsPending}
        hint="Waiting in the queue"
      />
      <StatCard
        href="/jobs?status=FAILED"
        icon={AlertTriangle}
        title="Failed jobs"
        value={stats.jobsFailed}
        hint="Need a retry or fix"
        tone={stats.jobsFailed ? "danger" : "default"}
      />
      <StatCard
        href="/files"
        icon={FolderOpen}
        title="Files"
        value={stats.files}
        hint="Stored uploads"
      />
      <StatCard
        href="/notifications"
        icon={Bell}
        title="Unread"
        value={stats.unread}
        hint="Notifications in your inbox"
        tone={stats.unread ? "warning" : "default"}
      />
    </div>
  );
}
