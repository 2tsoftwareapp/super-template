import type { INestApplication } from "@nestjs/common";

import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { FilesService } from "../src/modules/files/files.service";
import { JobsService } from "../src/modules/jobs/jobs.service";
import { NotificationsService } from "../src/modules/notifications/notifications.service";
import { UsersService } from "../src/modules/users/users.service";
import { ADMIN_ID, MEMBER_ID, createTestApp, signToken } from "./support";

const page = (total: number) => ({
  data: [],
  meta: { page: 1, limit: 1, total, totalPages: total },
});

describe("stats (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp((builder) =>
      builder
        .overrideProvider(UsersService)
        .useValue({ list: async () => page(7) })
        .overrideProvider(FilesService)
        .useValue({ list: async () => page(3) })
        .overrideProvider(NotificationsService)
        .useValue({
          listForUser: async () => ({ ...page(4), meta: { ...page(4).meta, unread: 2 } }),
        })
        .overrideProvider(JobsService)
        .useValue({
          list: async (input: { status?: string }) => page(input.status === "PENDING" ? 5 : 6),
        }),
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns the admin overview in one response", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/stats/overview")
      .set("authorization", `Bearer ${signToken(ADMIN_ID)}`)
      .expect(200);

    expect(response.body.data).toEqual({
      users: 7,
      files: 3,
      unread: 2,
      jobsPending: 5,
      jobsFailed: 6,
    });
  });

  it("rejects a non-admin token", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/stats/overview")
      .set("authorization", `Bearer ${signToken(MEMBER_ID)}`)
      .expect(403);

    expect(response.body.error.code).toBe("AUTH_FORBIDDEN");
  });
});
