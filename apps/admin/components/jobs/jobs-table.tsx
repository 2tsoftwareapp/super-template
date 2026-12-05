"use client";

import { Eye, MoreHorizontal, RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@lean/ui/primitives/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@lean/ui/primitives/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@lean/ui/primitives/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@lean/ui/primitives/table";
import { Time } from "@lean/ui/relative-time";
import { StatusBadge } from "@/components/status-badge";

export interface Job {
  id: string;
  type: string;
  status: string;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  payload: unknown;
  result: unknown;
  runAt: string;
  createdAt: string;
}

function JsonBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd>
        <pre className="mt-1 max-h-56 overflow-auto rounded-md border bg-muted/40 p-3 text-xs">
          {value === null || value === undefined ? "—" : JSON.stringify(value, null, 2)}
        </pre>
      </dd>
    </div>
  );
}

function JobDetail({ job, onRetry }: { job: Job; onRetry?: (job: Job) => void }) {
  return (
    <dl className="grid gap-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Job id</dt>
          <dd className="break-all font-mono text-xs">{job.id}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Attempts</dt>
          <dd>
            {job.attempts}/{job.maxAttempts}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Run at</dt>
          <dd>
            <Time iso={job.runAt} />
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Created</dt>
          <dd>
            <Time iso={job.createdAt} />
          </dd>
        </div>
      </div>
      {job.lastError ? (
        <div>
          <dt className="text-sm font-medium text-muted-foreground">Last error</dt>
          <dd className="mt-1 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            {job.lastError}
          </dd>
        </div>
      ) : null}
      <JsonBlock label="Payload" value={job.payload} />
      <JsonBlock label="Result" value={job.result} />
      {job.status === "FAILED" && onRetry ? (
        <Button onClick={() => onRetry(job)}>
          <RotateCcw />
          Retry job
        </Button>
      ) : null}
    </dl>
  );
}

function JobRow({
  job,
  onDetail,
  onRetry,
}: {
  job: Job;
  onDetail: (job: Job) => void;
  onRetry?: (job: Job) => void;
}) {
  return (
    <TableRow>
      <TableCell className="max-w-36 truncate font-mono text-xs" title={job.type}>
        {job.type}
      </TableCell>
      <TableCell>
        <StatusBadge status={job.status} />
      </TableCell>
      <TableCell className="hidden tabular-nums lg:table-cell">
        {job.attempts}/{job.maxAttempts}
      </TableCell>
      <TableCell className="hidden max-w-52 truncate text-muted-foreground xl:table-cell">
        {job.lastError ?? "—"}
      </TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">
        <Time iso={job.createdAt} />
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Actions for job ${job.type}`}>
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onDetail(job)}>
              <Eye />
              View details
            </DropdownMenuItem>
            {job.status === "FAILED" && onRetry ? (
              <DropdownMenuItem onSelect={() => onRetry(job)}>
                <RotateCcw />
                Retry
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

export function JobsTable({ jobs, onRetry }: { jobs: Job[]; onRetry?: (job: Job) => void }) {
  const [detail, setDetail] = useState<Job | null>(null);

  if (jobs.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No jobs match.</p>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden lg:table-cell">Attempts</TableHead>
            <TableHead className="hidden xl:table-cell">Last error</TableHead>
            <TableHead className="hidden md:table-cell">Created</TableHead>
            <TableHead className="w-12 text-right" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} onDetail={setDetail} onRetry={onRetry} />
          ))}
        </TableBody>
      </Table>

      <Sheet open={detail !== null} onOpenChange={(open) => !open && setDetail(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-mono text-sm">{detail?.type}</SheetTitle>
            <SheetDescription className="flex items-center gap-2">
              {detail ? <StatusBadge status={detail.status} /> : null}
            </SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">
            {detail ? <JobDetail job={detail} onRetry={onRetry} /> : null}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
