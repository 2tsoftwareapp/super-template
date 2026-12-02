"use client";

import { useCallback, useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle, FormError, Label, Pager } from "@lean/ui";
import { EnqueueJobForm } from "@/components/jobs/enqueue-job-form";
import { JobsTable, type Job } from "@/components/jobs/jobs-table";
import { PageHeader } from "@/components/page-header";
import { sessionFetch } from "@lean/next-bff/client";

interface ListResponse {
  data: Job[];
  meta: { page: number; total: number; totalPages: number };
}

const PAGE_SIZE = 20;
const STATUSES = ["", "PENDING", "PROCESSING", "DONE", "FAILED"] as const;

function StatusFilter({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="status-filter">Status</Label>
      <select
        id="status-filter"
        className="h-9 rounded-md border bg-transparent px-3 text-sm"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {STATUSES.map((option) => (
          <option key={option} value={option}>
            {option || "All"}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const filter = status ? `&status=${status}` : "";
    const response = await sessionFetch(`/api/jobs?page=${page}&limit=${PAGE_SIZE}${filter}`);

    if (!response.ok) {
      setError("Could not load jobs");
      return;
    }

    const body = (await response.json()) as ListResponse;
    setJobs(body.data);
    setMeta(body.meta);
  }, [page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <PageHeader
        title={`Jobs (${meta.total})`}
        description="The worker claims PENDING rows with SKIP LOCKED; run it with bun run dev:worker."
      />
      <Card>
        <CardHeader>
          <CardTitle>Enqueue a job</CardTitle>
        </CardHeader>
        <CardContent>
          <EnqueueJobForm onEnqueued={() => void load()} />
        </CardContent>
      </Card>
      <FormError message={error} />
      <Card>
        <CardContent className="space-y-4">
          <StatusFilter
            value={status}
            onChange={(next) => {
              setPage(1);
              setStatus(next);
            }}
          />
          <JobsTable jobs={jobs} />
          <Pager page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
        </CardContent>
      </Card>
    </main>
  );
}
