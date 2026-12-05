import { Module } from "@nestjs/common";

import { RolesGuard } from "../../shared/roles.guard";
import { FilesModule } from "../files/files.module";
import { JobsModule } from "../jobs/jobs.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { UsersModule } from "../users/users.module";
import { StatsController } from "./stats.controller";
import { StatsService } from "./stats.service";

@Module({
  imports: [UsersModule, FilesModule, JobsModule, NotificationsModule],
  controllers: [StatsController],
  providers: [StatsService, RolesGuard],
})
export class StatsModule {}
