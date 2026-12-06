import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module";
import { FilesModule } from "../files/files.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { RolesGuard } from "../../shared/roles.guard";
import { UserRemovalService } from "./user-removal.service";
import { UsersController } from "./users.controller";
import { UsersRepository } from "./users.repository";
import { UsersService } from "./users.service";

@Module({
  imports: [AuthModule, FilesModule, NotificationsModule],
  controllers: [UsersController],
  providers: [UsersRepository, UsersService, UserRemovalService, RolesGuard],
  exports: [UsersService],
})
export class UsersModule {}
