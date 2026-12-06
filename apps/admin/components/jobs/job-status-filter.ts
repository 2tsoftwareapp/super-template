export const JOB_STATUS_FILTERS = ["", "PENDING", "PROCESSING", "DONE", "FAILED"] as const;

export type JobStatusFilter = (typeof JOB_STATUS_FILTERS)[number];

/** Parses the optional status query parameter into the supported filter set. */
export function parseJobStatusFilter(value: string | undefined): JobStatusFilter {
  return (JOB_STATUS_FILTERS as readonly string[]).includes(value ?? "")
    ? ((value ?? "") as JobStatusFilter)
    : "";
}
