import { loadWorkerEnv } from "@lean/config";
import {
  claimJobs,
  cleanupMaintenance,
  completeJob,
  createDatabase,
  failJob,
  type ClaimedJob,
  type Database,
} from "@lean/db";

import { handlers } from "./handlers";
import { log } from "./log";
import { PermanentJobError } from "./permanent-job-error";

const BATCH_SIZE = 5;
const IDLE_SLEEP_MS = 500;
/** A handler slower than this is failed and retried instead of stalling the queue. */
const JOB_TIMEOUT_MS = 60_000;
/** claimJobs sweeps abandoned PROCESSING rows; doing it every pass is a wasted UPDATE. */
const SWEEP_EVERY_MS = 60_000;
/** Retention cleanup runs once per interval, not per loop. */
const CLEANUP_EVERY_MS = 60 * 60_000;
/** A DB error backs off exponentially so a Postgres outage does not hot-loop. */
const DB_BACKOFF_BASE_MS = 1_000;
const DB_BACKOFF_MAX_MS = 30_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const withTimeout = <T>(promise: Promise<T>, ms: number, label: string): Promise<T> =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms),
    ),
  ]);

async function runJob(db: Database, job: ClaimedJob): Promise<void> {
  const handler = handlers[job.type];

  const fields = { jobId: job.id, type: job.type, attempt: job.attempts };

  if (!handler) {
    await failJob(db, job, `No handler for ${job.type}`, false);
    log("error", "job has no handler", fields);
    return;
  }

  try {
    const result = await withTimeout(handler(job.payload), JOB_TIMEOUT_MS, `Job ${job.type}`);
    await completeJob(db, job, result);
    log("info", "job completed", fields);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const retryable = !(error instanceof PermanentJobError);

    await failJob(db, job, message, retryable);
    log(retryable ? "warn" : "error", "job failed", { ...fields, retryable, error: message });
  }
}

async function runMaintenance(db: Database, now: number, state: { lastCleanupAt: number }) {
  if (now - state.lastCleanupAt < CLEANUP_EVERY_MS) {
    return;
  }

  state.lastCleanupAt = now;

  try {
    const cleaned = await cleanupMaintenance(db);
    const total = Object.values(cleaned).reduce((sum, n) => sum + n, 0);
    if (total > 0) {
      log("info", "maintenance cleanup", { ...cleaned });
    }
  } catch (error) {
    log("warn", "maintenance cleanup failed", {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function claimBatch(
  db: Database,
  runOnce: boolean,
  state: { dbFailures: number; lastSweepAt: number },
): Promise<ClaimedJob[] | null> {
  const now = Date.now();
  const sweepAbandoned = now - state.lastSweepAt >= SWEEP_EVERY_MS;
  if (sweepAbandoned) {
    state.lastSweepAt = now;
  }

  try {
    const batch = await claimJobs(db, BATCH_SIZE, { sweepAbandoned });
    state.dbFailures = 0;
    return batch;
  } catch (error) {
    state.dbFailures += 1;
    const delay = Math.min(DB_BACKOFF_BASE_MS * 2 ** (state.dbFailures - 1), DB_BACKOFF_MAX_MS);
    log("error", "claim failed; backing off", {
      error: error instanceof Error ? error.message : String(error),
      retryInMs: delay,
    });

    if (runOnce) {
      throw error;
    }

    await sleep(delay);
    return null;
  }
}

async function processBatch(db: Database, batch: ClaimedJob[]): Promise<void> {
  for (const job of batch) {
    try {
      await runJob(db, job);
    } catch (error) {
      // runJob already records handler failures; this covers failJob/completeJob DB errors.
      log("error", "job bookkeeping failed", {
        jobId: job.id,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

/** SIGTERM/SIGINT stop claiming; the batch in hand finishes so no row is left PROCESSING. */
async function main(): Promise<void> {
  const runOnce = process.argv.includes("--once");
  const { db, pool } = createDatabase(loadWorkerEnv().DATABASE_URL);
  let stopping = false;
  const stop = () => {
    stopping = true;
    log("info", "stopping after the current batch");
  };

  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);

  log("info", "worker started", { once: runOnce });

  const claimState = { dbFailures: 0, lastSweepAt: 0 };
  const maintenanceState = { lastCleanupAt: 0 };

  try {
    while (!stopping) {
      const batch = await claimBatch(db, runOnce, claimState);

      if (batch === null) {
        continue;
      }

      await runMaintenance(db, Date.now(), maintenanceState);

      if (batch.length === 0) {
        if (runOnce) {
          return;
        }

        await sleep(IDLE_SLEEP_MS);
        continue;
      }

      await processBatch(db, batch);
    }
  } finally {
    await pool.end();
  }
}

void main().catch((error: unknown) => {
  log("error", "worker crashed", { error: error instanceof Error ? error.stack : String(error) });
  process.exit(1);
});
