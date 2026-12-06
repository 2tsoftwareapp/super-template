import { Inject, Injectable } from "@nestjs/common";

import type { RequestUser } from "../../shared/current-user.decorator";
import { FilesService } from "../files/files.service";
import { JobsService } from "../jobs/jobs.service";
import { NotificationsService } from "../notifications/notifications.service";
import { UsersService } from "../users/users.service";
import type { OverviewStats } from "./stats.dto";

@Injectable()
export class StatsService {
  constructor(
    @Inject(UsersService) private readonly users: UsersService,
    @Inject(FilesService) private readonly files: FilesService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(JobsService) private readonly jobs: JobsService,
  ) {}

  async overview(user: RequestUser): Promise<OverviewStats> {
    const [users, files, unread, jobsPending, jobsFailed] = await Promise.all([
      this.users.count(),
      this.files.count(user),
      this.notifications.unreadCountForUser(user.userId),
      this.jobs.countByStatus("PENDING"),
      this.jobs.countByStatus("FAILED"),
    ]);

    return {
      users,
      files,
      unread,
      jobsPending,
      jobsFailed,
    };
  }
}
