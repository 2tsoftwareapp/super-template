import { Controller, Get, Inject, UseGuards } from "@nestjs/common";

import { CurrentUser, type RequestUser } from "../../shared/current-user.decorator";
import { Roles } from "../../shared/roles.decorator";
import { RolesGuard } from "../../shared/roles.guard";
import type { OverviewStats } from "./stats.dto";
import { StatsService } from "./stats.service";

@Controller("stats")
@UseGuards(RolesGuard)
@Roles("ADMIN")
export class StatsController {
  constructor(@Inject(StatsService) private readonly stats: StatsService) {}

  @Get("overview")
  async overview(@CurrentUser() user: RequestUser): Promise<{ data: OverviewStats }> {
    return { data: await this.stats.overview(user) };
  }
}
