"use client";

import { ErrorRetry } from "@lean/ui/error-retry";
import { PageHeader } from "@lean/ui/page-header";
import { SkeletonRows } from "@lean/ui/skeleton-rows";
import { JobsTable } from "@/components/jobs/jobs-table";
import { StatsGrid } from "./stats-grid";
import { useDashboard } from "./use-dashboard";

export function DashboardScreen() {
  const { stats, jobs, jobsLoading, error, reload } = useDashboard();

  return (
    <main className="space-y-6">
      <PageHeader title="Dashboard" description="Operations console for the lean template." />
      {error ? <ErrorRetry message={error} onRetry={reload} /> : null}
      <StatsGrid stats={stats} />
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Recent jobs</h2>
        <div className="rounded-lg border bg-card p-4">
          {jobsLoading ? <SkeletonRows rows={3} columns={6} /> : <JobsTable jobs={jobs} />}
        </div>
      </section>
    </main>
  );
}
