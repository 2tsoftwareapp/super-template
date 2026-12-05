"use client";

import { jobsResponseSchema, overviewStatsResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

import { ErrorRetry } from "@lean/ui/error-retry";
import { PageHeader } from "@lean/ui/page-header";
import { SkeletonRows } from "@lean/ui/skeleton-rows";
import { JobsTable } from "@/components/jobs/jobs-table";
import { StatsGrid, type Stats } from "@/components/stats-grid";

const EMPTY: Stats = {
  users: null,
  files: null,
  unread: null,
  jobsPending: null,
  jobsFailed: null,
};

export default function HomePage() {
  const overview = useApiResource(
    "/api/stats",
    overviewStatsResponseSchema,
    "Could not load the overview",
  );
  const jobs = useApiResource(
    "/api/jobs?page=1&limit=5",
    jobsResponseSchema,
    "Could not load jobs",
  );
  const error = overview.error ?? jobs.error;

  return (
    <main className="space-y-6">
      <PageHeader title="Dashboard" description="Operations console for the lean template." />
      {error ? (
        <ErrorRetry
          message={error}
          onRetry={() => {
            void overview.reload();
            void jobs.reload();
          }}
        />
      ) : null}
      <StatsGrid stats={overview.data?.data ?? EMPTY} />
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">Recent jobs</h2>
        <div className="rounded-lg border bg-card p-4">
          {jobs.loading ? (
            <SkeletonRows rows={3} columns={6} />
          ) : (
            <JobsTable jobs={jobs.data?.data ?? []} />
          )}
        </div>
      </section>
    </main>
  );
}
