"use client";

import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";
import { JobsTable } from "@/components/jobs/jobs-table";
import { StatsGrid } from "./stats-grid";
import { useDashboard } from "./use-dashboard";

export function DashboardScreen() {
  const { stats, jobs, jobsLoading, error, reload } = useDashboard();

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Operations console for the lean template." />
      {error ? <ErrorRetry message={error} onRetry={reload} /> : null}
      <StatsGrid stats={stats} />
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Recent jobs</h2>
        <div className="rounded-lg border bg-card p-4">
          {jobsLoading ? <SkeletonRows rows={3} columns={6} /> : <JobsTable jobs={jobs} />}
        </div>
      </section>
    </div>
  );
}
