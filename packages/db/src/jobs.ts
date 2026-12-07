import { and, count, desc, eq, sql } from "drizzle-orm";

import type { Executor } from "./client";
import { jobs, type JobRow } from "./schema";

export type JobStatus = "PENDING" | "PROCESSING" | "DONE" | "FAILED";

export interface ClaimedJob {
  id: string;
  type: string;
  payload: unknown;
  attempts: number;
  maxAttempts: number;
  /** The claim's `updated_at`: an outcome is recorded only while it still matches. */
  claimedAt: Date;
}

type ClaimRef = Pick<ClaimedJob, "id" | "claimedAt">;

export interface EnqueueJobInput {
  type: string;
  payload?: unknown;
  runAt?: Date;
  maxAttempts?: number;
}

/** Base for exponential backoff, capped so a poisoned job cannot starve the queue. */
const BACKOFF_BASE_SECONDS = 15;
const BACKOFF_MAX_SECONDS = 300;
/**
 * A PROCESSING row untouched for this long belongs to a worker that died; it is
 * claimed again (counting an attempt). Handlers must finish well within it and
 * be idempotent.
 */
export const JOB_LOCK_TIMEOUT_SECONDS = 600;

/** Delay before retry number `attempts + 1`: 15s, 30s, 60s … capped at 5 minutes. */
export function retryDelaySeconds(attempts: number): number {
  return Math.min(BACKOFF_BASE_SECONDS * 2 ** attempts, BACKOFF_MAX_SECONDS);
}

export async function enqueueJob(db: Executor, input: EnqueueJobInput): Promise<JobRow> {
  const [row] = await db
    .insert(jobs)
    .values({
      type: input.type,
      payload: (input.payload ?? {}) as JobRow["payload"],
      ...(input.runAt ? { runAt: input.runAt } : {}),
      ...(input.maxAttempts ? { maxAttempts: input.maxAttempts } : {}),
    })
    .returning();

  if (!row) {
    throw new Error("Job insert returned no row");
  }

  return row;
}

/**
 * Single statement claim: concurrent workers take distinct rows and never block
 * on each other. PROCESSING rows are invisible to the next claim until the
 * worker marks them done/failed, or until JOB_LOCK_TIMEOUT_SECONDS passes.
 */
export async function claimJobs(
  db: Executor,
  limit: number,
  options: { sweepAbandoned?: boolean } = {},
): Promise<ClaimedJob[]> {
  if (options.sweepAbandoned !== false) {
    await failAbandonedJobs(db);
  }

  const result = await db.execute<{
    id: string;
    type: string;
    payload: unknown;
    attempts: number;
    max_attempts: number;
    updated_at: Date | string;
  }>(sql`
    UPDATE ${jobs}
    SET status = 'PROCESSING',
        attempts = CASE WHEN status = 'PROCESSING' THEN attempts + 1 ELSE attempts END,
        updated_at = date_trunc('milliseconds', now())
    WHERE id IN (
      SELECT id FROM ${jobs}
      WHERE (status = 'PENDING' AND run_at <= now())
         OR (status = 'PROCESSING' AND ${isAbandoned} AND attempts + 1 < max_attempts)
      ORDER BY run_at ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id, type, payload, attempts, max_attempts, updated_at
  `);

  return (result.rows ?? []).map((row) => ({
    id: row.id,
    type: row.type,
    payload: row.payload,
    attempts: row.attempts,
    maxAttempts: row.max_attempts,
    claimedAt: new Date(row.updated_at),
  }));
}

const isAbandoned = sql`updated_at < now() - (${JOB_LOCK_TIMEOUT_SECONDS} * interval '1 second')`;

/** An abandoned job whose missed attempt was its last one fails instead of running again. */
async function failAbandonedJobs(db: Executor): Promise<void> {
  await db.execute(sql`
    UPDATE ${jobs}
    SET status = 'FAILED',
        attempts = attempts + 1,
        last_error = 'Worker stopped before finishing the last attempt',
        updated_at = now()
    WHERE status = 'PROCESSING' AND ${isAbandoned} AND attempts + 1 >= max_attempts
  `);
}

/** No-op when the claim expired and another worker took the job over. */
export async function completeJob(db: Executor, job: ClaimRef, result: unknown): Promise<void> {
  await db
    .update(jobs)
    .set({
      status: "DONE",
      result: (result ?? null) as JobRow["result"],
      lastError: null,
      updatedAt: new Date(),
    })
    .where(ownsClaim(job));
}

const ownsClaim = (job: ClaimRef) =>
  and(eq(jobs.id, job.id), eq(jobs.status, "PROCESSING"), eq(jobs.updatedAt, job.claimedAt));

/**
 * Failed attempt: attempts + 1, then either FAILED (budget exhausted or the
 * error is not retryable) or back to PENDING with an exponential delay, so
 * retries do not spin in one pass. Like `completeJob`, a no-op for an expired claim.
 */
export async function failJob(
  db: Executor,
  job: Pick<ClaimedJob, "id" | "attempts" | "maxAttempts" | "claimedAt">,
  error: string,
  retryable = true,
): Promise<void> {
  const exhausted = !retryable || job.attempts + 1 >= job.maxAttempts;
  const delaySeconds = exhausted ? 0 : retryDelaySeconds(job.attempts);

  await db.execute(sql`
    UPDATE ${jobs}
    SET attempts = attempts + 1,
        status = ${exhausted ? "FAILED" : "PENDING"},
        run_at = now() + (${delaySeconds} * interval '1 second'),
        last_error = ${error},
        updated_at = now()
    WHERE id = ${job.id} AND status = 'PROCESSING' AND updated_at = ${job.claimedAt.toISOString()}
  `);
}

export async function listJobs(
  db: Executor,
  input: { page: number; limit: number; status?: JobStatus },
): Promise<{ rows: JobRow[]; total: number }> {
  const where = input.status ? eq(jobs.status, input.status) : undefined;

  const [rows, [totalRow]] = await Promise.all([
    db
      .select()
      .from(jobs)
      .where(where)
      .orderBy(desc(jobs.createdAt), desc(jobs.id))
      .limit(input.limit)
      .offset((input.page - 1) * input.limit),
    db.select({ value: count() }).from(jobs).where(where),
  ]);

  return { rows, total: Number(totalRow?.value ?? 0) };
}

export async function countJobsByStatus(db: Executor, status: JobStatus): Promise<number> {
  const [row] = await db.select({ value: count() }).from(jobs).where(eq(jobs.status, status));

  return Number(row?.value ?? 0);
}

export async function findJob(db: Executor, id: string): Promise<JobRow | null> {
  const [row] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);

  return row ?? null;
}

/** Requeue a FAILED job with a fresh attempt budget; null when the job is not retryable. */
export async function retryJob(db: Executor, id: string): Promise<JobRow | null> {
  const [row] = await db
    .update(jobs)
    .set({
      status: "PENDING",
      attempts: 0,
      result: null,
      lastError: null,
      runAt: new Date(),
      updatedAt: new Date(),
    })
    .where(and(eq(jobs.id, id), eq(jobs.status, "FAILED")))
    .returning();

  return row ?? null;
}
