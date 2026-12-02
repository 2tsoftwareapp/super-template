"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ErrorRetry,
  Label,
  Pager,
  Select,
  SkeletonRows,
} from "@lean/ui";
import { EnqueueJobForm } from "@/components/jobs/enqueue-job-form";
import { JobsTable, type Job } from "@/components/jobs/jobs-table";
import { PageHeader } from "@/components/page-header";
import { sessionFetch } from "@lean/next-bff/client";

interface ListResponse {
  data: Job[];
  meta: { page: number; total: number; totalPages: number };
}

const PAGE_SIZE = 20;
const POLL_MS = 5000;
const STATUSES = ["", "PENDING", "PROCESSING", "DONE", "FAILED"] as const;

function StatusFilter({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="status-filter">Status</Label>
      <Select
        id="status-filter"
        className="w-36"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {STATUSES.map((option) => (
          <option key={option} value={option}>
            {option || "All"}
          </option>
        ))}
      </Select>
    </div>
  );
}

function EnqueueCard({ onEnqueued }: { onEnqueued: () => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Enqueue a job</CardTitle>
      </CardHeader>
      <CardContent>
        <EnqueueJobForm onEnqueued={onEnqueued} />
      </CardContent>
    </Card>
  );
}

function JobsHeader({
  total,
  updatedAt,
  onRefresh,
}: {
  total: number;
  updatedAt: Date | null;
  onRefresh: () => void;
}) {
  const description = updatedAt
    ? `Auto-refreshes every 5s — last updated ${updatedAt.toLocaleTimeString()}.`
    : "The worker claims PENDING rows with SKIP LOCKED.";

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <PageHeader title={`Jobs (${total})`} description={description} />
      <Button variant="outline" size="sm" onClick={onRefresh}>
        <RefreshCw className="size-4" aria-hidden />
        Refresh
      </Button>
    </div>
  );
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const loadingRef = useRef(false);

  const load = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    const filter = status ? `&status=${status}` : "";
    const response = await sessionFetch(`/api/jobs?page=${page}&limit=${PAGE_SIZE}${filter}`);
    loadingRef.current = false;

    if (!response.ok) {
      setLoading(false);
      setError(
        response.status === 403 ? "Your role cannot inspect the queue" : "Could not load jobs",
      );
      return;
    }

    const body = (await response.json()) as ListResponse;
    setJobs(body.data);
    setMeta(body.meta);
    setError(null);
    setLoading(false);
    setUpdatedAt(new Date());
  }, [page, status]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <JobsHeader total={meta.total} updatedAt={updatedAt} onRefresh={() => void load()} />
      <EnqueueCard onEnqueued={() => void load()} />
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      <Card>
        <CardContent className="space-y-4">
          <StatusFilter
            value={status}
            onChange={(next) => {
              setPage(1);
              setStatus(next);
            }}
          />
          {loading && jobs.length === 0 ? (
            <SkeletonRows rows={5} columns={5} />
          ) : (
            <JobsTable jobs={jobs} />
          )}
          <Pager page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
        </CardContent>
      </Card>
    </main>
  );
}
