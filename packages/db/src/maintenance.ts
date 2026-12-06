import { and, inArray, isNotNull, lt, or } from "drizzle-orm";

import type { Executor } from "./client";
import { jobs, notifications, passwordResets, sessions } from "./schema";

const SESSION_RETENTION_DAYS = 7;
const RESET_RETENTION_DAYS = 7;
const JOB_RETENTION_DAYS = 30;
const READ_NOTIFICATION_RETENTION_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface CleanupResult {
  sessions: number;
  passwordResets: number;
  jobs: number;
  notifications: number;
}

/**
 * Deletes rows past their useful life. Revoked sessions are kept until they
 * expire so a replayed refresh token still triggers reuse detection; once
 * `expires_at` passes the token is dead either way.
 */
export async function cleanupMaintenance(db: Executor): Promise<CleanupResult> {
  const now = Date.now();
  const sessionCutoff = new Date(now - SESSION_RETENTION_DAYS * DAY_MS);
  const resetCutoff = new Date(now - RESET_RETENTION_DAYS * DAY_MS);
  const jobCutoff = new Date(now - JOB_RETENTION_DAYS * DAY_MS);
  const notificationCutoff = new Date(now - READ_NOTIFICATION_RETENTION_DAYS * DAY_MS);

  const deletedSessions = await db
    .delete(sessions)
    .where(lt(sessions.expiresAt, sessionCutoff))
    .returning({ id: sessions.id });

  const deletedResets = await db
    .delete(passwordResets)
    .where(
      or(
        lt(passwordResets.expiresAt, resetCutoff),
        and(isNotNull(passwordResets.usedAt), lt(passwordResets.usedAt, resetCutoff)),
      ),
    )
    .returning({ id: passwordResets.id });

  const deletedJobs = await db
    .delete(jobs)
    .where(and(inArray(jobs.status, ["DONE", "FAILED"]), lt(jobs.updatedAt, jobCutoff)))
    .returning({ id: jobs.id });

  const deletedNotifications = await db
    .delete(notifications)
    .where(and(isNotNull(notifications.readAt), lt(notifications.readAt, notificationCutoff)))
    .returning({ id: notifications.id });

  return {
    sessions: deletedSessions.length,
    passwordResets: deletedResets.length,
    jobs: deletedJobs.length,
    notifications: deletedNotifications.length,
  };
}
