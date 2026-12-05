"use client";

import { Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import { errorMessage, sendJson } from "@lean/next-bff/client";

import { ErrorRetry } from "@lean/ui/error-retry";
import { PageHeader } from "@lean/ui/page-header";
import { Pager } from "@lean/ui/pager";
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
import { SkeletonRows } from "@lean/ui/skeleton-rows";
import { toast } from "@lean/ui/toast";
import { EnqueueJobForm } from "@/components/jobs/enqueue-job-form";
import { JobsTable, type Job } from "@/components/jobs/jobs-table";
import { useJobList } from "@/components/jobs/use-job-list";

const STATUSES = ["", "PENDING", "PROCESSING", "DONE", "FAILED"] as const;

function initialStatus(): string {
  if (typeof window === "undefined") return "";
  const status = new URLSearchParams(window.location.search).get("status") ?? "";
  return (STATUSES as readonly string[]).includes(status) ? status : "";
}

function JobsToolbar({ onRefresh, onEnqueued }: { onRefresh: () => void; onEnqueued: () => void }) {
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
            onEnqueued={() => {
              setOpen(false);
              onEnqueued();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function JobsPage() {
  const [status, setStatus] = useState(initialStatus);
  const { jobs, meta, loading, error, load, setPage } = useJobList(status);

  async function retry(job: Job): Promise<void> {
    const response = await sendJson(`/api/jobs/${job.id}/retry`, "POST", {});
    if (!response.ok) {
      toast.error(await errorMessage(response, "Could not retry the job"));
      return;
    }
    toast.success(`Requeued ${job.type}`);
    await load();
  }

  return (
    <main className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          title={`Jobs (${meta.total})`}
          description="The worker claims PENDING rows with SKIP LOCKED; refreshes every 5s."
        />
        <JobsToolbar onRefresh={() => void load()} onEnqueued={() => void load()} />
      </div>
      <Tabs
        value={status}
        onValueChange={(next) => {
          setPage(1);
          setStatus(next);
        }}
      >
        <TabsList>
          {STATUSES.map((option) => (
            <TabsTrigger key={option || "all"} value={option}>
              {option || "All"}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      <div className="rounded-lg border bg-card">
        <div className="p-4">
          {loading && jobs.length === 0 ? (
            <SkeletonRows rows={5} columns={6} />
          ) : (
            <JobsTable jobs={jobs} onRetry={(job) => void retry(job)} />
          )}
          <div className="pt-4">
            <Pager page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </div>
        </div>
      </div>
    </main>
  );
}
