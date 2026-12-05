import { Inject, Injectable } from "@nestjs/common";

import type { RequestUser } from "../../shared/current-user.decorator";
import { FilesService } from "../files/files.service";
import { JobsService } from "../jobs/jobs.service";
import { NotificationsService } from "../notifications/notifications.service";
import { UsersService } from "../users/users.service";
import type { OverviewStats } from "./stats.dto";

const FIRST_PAGE = { page: 1, limit: 1 };

@Injectable()
export class StatsService {
  constructor(
    @Inject(UsersService) private readonly users: UsersService,
    @Inject(FilesService) private readonly files: FilesService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(JobsService) private readonly jobs: JobsService,
  ) {}

  async overview(user: RequestUser): Promise<OverviewStats> {
    const [users, files, notifications, pending, failed] = await Promise.all([
      this.users.list(FIRST_PAGE),
      this.files.list(user, FIRST_PAGE),
      this.notifications.listForUser(user.userId, FIRST_PAGE.page, FIRST_PAGE.limit),
      this.jobs.list({ ...FIRST_PAGE, status: "PENDING" }),
      this.jobs.list({ ...FIRST_PAGE, status: "FAILED" }),
    ]);

    return {
      users: users.meta.total,
      files: files.meta.total,
      unread: notifications.meta.unread,
      jobsPending: pending.meta.total,
      jobsFailed: failed.meta.total,
    };
  }
}
