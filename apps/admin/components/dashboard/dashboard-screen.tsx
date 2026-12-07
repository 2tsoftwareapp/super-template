"use client";

import { ArrowRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";
import { Button } from "@lean/ui/primitives/button";
import { JobsTable } from "@/components/jobs/jobs-table";
import { WorkspacePageHeader } from "@/components/workspace-layout";
import { StatsGrid } from "./stats-grid";
import { useDashboard } from "./use-dashboard";
import { WorkspaceAttention } from "./workspace-attention";

export function DashboardScreen() {
  const { stats, jobs, jobsLoading, error, reload } = useDashboard();
  return (
    <div className="space-y-7">
      <WorkspacePageHeader>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <PageHeader
            title="Dashboard"
            description="Your workspace at a glance. Keep people, files and background work moving."
          />
          <Button variant="outline" onClick={reload}>
            <RefreshCw />
            Refresh overview
          </Button>
        </div>
      </WorkspacePageHeader>
      {error ? <ErrorRetry message={error} onRetry={reload} /> : null}
      <StatsGrid stats={stats} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0 overflow-hidden rounded-xl border bg-card">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-5">
            <div>
              <h2 className="font-semibold">Recent jobs</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                The latest background work across your workspace.
              </p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/jobs">
                View all
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="p-2 sm:p-4">
            {jobsLoading ? <SkeletonRows rows={5} columns={6} /> : <JobsTable jobs={jobs} />}
          </div>
          <div className="border-t px-5 py-3 text-xs text-muted-foreground">
            Showing the {jobs.length} most recent jobs · Refresh to see updates
          </div>
        </section>
        <WorkspaceAttention stats={stats} />
      </div>
    </div>
  );
}
