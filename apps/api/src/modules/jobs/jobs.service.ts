import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import type { JobRow } from "@lean/db";

import { AppError, ERROR_CODES } from "../../shared/errors";
import { buildPageMeta, type PageMeta } from "../../shared/pagination";
import type { EnqueueJobDto, JobDto } from "./jobs.dto";
import { JobsRepository } from "./jobs.repository";

const toJobDto = (job: JobRow): JobDto => ({
  id: job.id,
  type: job.type,
  status: job.status,
  attempts: job.attempts,
  maxAttempts: job.maxAttempts,
  lastError: job.lastError,
  payload: job.payload,
  result: job.result,
  runAt: job.runAt.toISOString(),
  createdAt: job.createdAt.toISOString(),
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Reject malformed payloads at enqueue instead of letting the worker burn retries. */
function assertPayloadValid(type: string, payload: Record<string, unknown>): void {
  if (type !== "mail.send") {
    return;
  }

  const { to, subject, text } = payload;
  const valid =
    typeof to === "string" &&
    EMAIL_RE.test(to) &&
    typeof subject === "string" &&
    subject.length > 0 &&
    typeof text === "string" &&
    text.length > 0;

  if (!valid) {
    throw new AppError(
      ERROR_CODES.JOB_PAYLOAD_INVALID,
      "mail.send payload needs to (email), subject and text",
      HttpStatus.BAD_REQUEST,
    );
  }
}

@Injectable()
export class JobsService {
  constructor(@Inject(JobsRepository) private readonly jobs: JobsRepository) {}

  async enqueue(input: EnqueueJobDto): Promise<JobDto> {
    assertPayloadValid(input.type, input.payload ?? {});

    return toJobDto(await this.jobs.enqueue({ type: input.type, payload: input.payload ?? {} }));
  }

  async list(input: {
    page: number;
    limit: number;
    status?: "PENDING" | "PROCESSING" | "DONE" | "FAILED";
  }): Promise<{ data: JobDto[]; meta: PageMeta }> {
    const { rows, total } = await this.jobs.list(input);

    return { data: rows.map(toJobDto), meta: buildPageMeta(total, input.page, input.limit) };
  }

  async countByStatus(status: "PENDING" | "PROCESSING" | "DONE" | "FAILED"): Promise<number> {
    return this.jobs.countByStatus(status);
  }

  async get(jobId: string): Promise<JobDto> {
    const job = await this.jobs.findById(jobId);

    if (!job) {
      throw new AppError(ERROR_CODES.JOB_NOT_FOUND, "Job not found", HttpStatus.NOT_FOUND);
    }

    return toJobDto(job);
  }

  async retry(jobId: string): Promise<JobDto> {
    if (!(await this.jobs.findById(jobId))) {
      throw new AppError(ERROR_CODES.JOB_NOT_FOUND, "Job not found", HttpStatus.NOT_FOUND);
    }

    const retried = await this.jobs.retry(jobId);
    if (!retried) {
      throw new AppError(
        ERROR_CODES.JOB_NOT_RETRYABLE,
        "Only FAILED jobs can be retried",
        HttpStatus.CONFLICT,
      );
    }

    return toJobDto(retried);
  }
}
