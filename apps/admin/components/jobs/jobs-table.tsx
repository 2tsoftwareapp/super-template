"use client";

import { Fragment, useState } from "react";

import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Time,
} from "@lean/ui";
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

function DetailRow({ job }: { job: Job }) {
  return (
    <TableRow>
      <TableCell colSpan={6} className="bg-muted/40">
        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-medium text-muted-foreground">Result</dt>
            <dd>
              <pre className="mt-1 max-h-40 overflow-auto rounded-md border bg-background p-2">
                {job.result === null || job.result === undefined
                  ? "—"
                  : JSON.stringify(job.result, null, 2)}
              </pre>
            </dd>
          </div>
          <div className="space-y-2">
            <div>
              <dt className="font-medium text-muted-foreground">Payload</dt>
              <dd>
                <pre className="mt-1 max-h-40 overflow-auto rounded-md border bg-background p-2">
                  {JSON.stringify(job.payload ?? {}, null, 2)}
                </pre>
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Run at</dt>
              <dd>
                <Time iso={job.runAt} />
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Job id</dt>
              <dd className="font-mono">{job.id}</dd>
            </div>
          </div>
        </dl>
      </TableCell>
    </TableRow>
  );
}

export function JobsTable({ jobs }: { jobs: Job[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (jobs.length === 0) {
    return <p className="text-sm text-muted-foreground">No jobs match.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Attempts</TableHead>
          <TableHead>Last error</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Detail</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {jobs.map((job) => (
          <Fragment key={job.id}>
            <TableRow>
              <TableCell className="font-mono text-xs">{job.type}</TableCell>
              <TableCell>
                <StatusBadge status={job.status} />
              </TableCell>
              <TableCell>
                {job.attempts}/{job.maxAttempts}
              </TableCell>
              <TableCell className="max-w-xs whitespace-normal break-words text-muted-foreground">
                {job.lastError ?? "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                <Time iso={job.createdAt} />
              </TableCell>
              <TableCell>
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setOpenId(openId === job.id ? null : job.id)}
                  >
                    {openId === job.id ? "Hide" : "View"}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
            {openId === job.id ? <DetailRow job={job} /> : null}
          </Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
