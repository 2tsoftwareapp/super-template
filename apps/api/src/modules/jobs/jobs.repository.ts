import { Inject, Injectable } from "@nestjs/common";
import {
  countJobsByStatus,
  enqueueJob,
  findJob,
  listJobs,
  retryJob,
  type EnqueueJobInput,
  type JobStatus,
} from "@lean/db";

import { DatabaseService } from "../../shared/database.service";

@Injectable()
export class JobsRepository {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  enqueue(input: EnqueueJobInput) {
    return enqueueJob(this.database.db, input);
  }

  list(input: { page: number; limit: number; status?: JobStatus }) {
    return listJobs(this.database.db, input);
  }

  countByStatus(status: JobStatus) {
    return countJobsByStatus(this.database.db, status);
  }

  findById(jobId: string) {
    return findJob(this.database.db, jobId);
  }

  retry(jobId: string) {
    return retryJob(this.database.db, jobId);
  }
}
