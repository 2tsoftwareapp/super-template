"use client";

import { jobsResponseSchema, overviewStatsResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

/** Overview counts plus the newest jobs shown on the admin dashboard. */
export function useDashboard() {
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

  function reload(): void {
    void overview.reload();
    void jobs.reload();
  }

  return {
    stats: overview.data?.data ?? null,
    jobs: jobs.data?.data ?? [],
    jobsLoading: jobs.loading,
    error: overview.error ?? jobs.error,
    reload,
  };
}
