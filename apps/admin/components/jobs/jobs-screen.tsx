"use client";

import { Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import type { JobContract } from "@lean/next-bff/contracts";

import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { Pager } from "@lean/ui/components/layout/pager";
import { Button } from "@lean/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@lean/ui/primitives/dialog";
import { Tabs, TabsList, TabsTrigger } from "@lean/ui/primitives/tabs";
import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";
import { toast } from "@lean/ui/lib/toast";
import { enqueueJob, retryJob, type EnqueueJobInput } from "./job-actions";
import { EnqueueJobForm } from "./enqueue-job-form";
import { JobsTable } from "./jobs-table";
import { parseJobStatusFilter, JOB_STATUS_FILTERS } from "./job-status-filter";
import { useJobList } from "./use-job-list";

interface JobsToolbarProps {
  onRefresh: () => void;
  onEnqueueJob: (input: EnqueueJobInput) => Promise<string | null>;
}

function JobsToolbar({ onRefresh, onEnqueueJob }: JobsToolbarProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={onRefresh}>
        <RefreshCw />
        Refresh
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm" className="ml-auto">
            <Plus />
            Enqueue job
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enqueue a job</DialogTitle>
            <DialogDescription>
              The worker claims it with SKIP LOCKED within seconds.
            </DialogDescription>
          </DialogHeader>
          <EnqueueJobForm
            onSubmit={async (input) => {
              const failure = await onEnqueueJob(input);
              if (!failure) setOpen(false);
              return failure;
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function JobsScreen({ initialStatus }: { initialStatus: string }) {
  const [status, setStatus] = useState(parseJobStatusFilter(initialStatus));
  const { jobs, meta, loading, error, reload, setPage } = useJobList(status);

  async function submitEnqueue(input: EnqueueJobInput): Promise<string | null> {
    const failure = await enqueueJob(input);
    if (failure) return failure;
    toast.success(`Enqueued ${input.type}`);
    await reload();
    return null;
  }

  async function retry(job: JobContract): Promise<void> {
    const failure = await retryJob(job.id);
    if (failure) {
      toast.error(failure);
      return;
    }
    toast.success(`Requeued ${job.type}`);
    await reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title={`Jobs (${meta.total})`}
          description="The worker claims PENDING rows with SKIP LOCKED; refreshes every 5s."
        />
        <JobsToolbar onRefresh={() => void reload()} onEnqueueJob={submitEnqueue} />
      </div>
      <Tabs
        value={status}
        onValueChange={(next) => {
          setPage(1);
          setStatus(parseJobStatusFilter(next));
        }}
      >
        <TabsList>
          {JOB_STATUS_FILTERS.map((option) => (
            <TabsTrigger key={option || "all"} value={option}>
              {option || "All"}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {error ? <ErrorRetry message={error} onRetry={() => void reload()} /> : null}
      <div className="rounded-lg border bg-card">
        <div className="p-4">
          {loading && jobs.length === 0 ? (
            <SkeletonRows rows={5} columns={6} />
          ) : (
            <JobsTable jobs={jobs} onRetry={(job) => void retry(job)} />
          )}
          <div className="pt-4">
            <Pager page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </div>
        </div>
      </div>
    </div>
  );
}
