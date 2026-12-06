import { z } from "zod";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export const USER_ROLES = ["USER", "ADMIN"] as const;
export const USER_STATUSES = ["ACTIVE", "BLOCKED"] as const;
export const JOB_STATUSES = ["PENDING", "PROCESSING", "DONE", "FAILED"] as const;

const pageMetaSchema = z.object({
  page: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string(),
  role: z.enum(USER_ROLES),
});

export const userSchema = publicUserSchema.extend({
  status: z.enum(USER_STATUSES),
  createdAt: z.string(),
});

export const fileSchema = z.object({
  id: z.string(),
  originalName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  uploaderId: z.string(),
  createdAt: z.string(),
});

export const jobSchema = z.object({
  id: z.string(),
  type: z.string(),
  status: z.enum(JOB_STATUSES),
  attempts: z.number(),
  maxAttempts: z.number(),
  lastError: z.string().nullable(),
  payload: jsonValueSchema,
  result: jsonValueSchema,
  runAt: z.string(),
  createdAt: z.string(),
});

export const notificationSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  body: z.string(),
  readAt: z.string().nullable(),
  createdAt: z.string(),
});

export const overviewStatsSchema = z.object({
  users: z.number(),
  files: z.number(),
  unread: z.number(),
  jobsPending: z.number(),
  jobsFailed: z.number(),
});

export const meResponseSchema = z.object({ data: publicUserSchema });
export const overviewStatsResponseSchema = z.object({ data: overviewStatsSchema });
export const usersResponseSchema = z.object({ data: z.array(userSchema), meta: pageMetaSchema });
export const userResponseSchema = z.object({ data: userSchema });
export const filesResponseSchema = z.object({ data: z.array(fileSchema), meta: pageMetaSchema });
export const jobsResponseSchema = z.object({ data: z.array(jobSchema), meta: pageMetaSchema });
export const notificationsResponseSchema = z.object({
  data: z.array(notificationSchema),
  meta: pageMetaSchema.extend({ unread: z.number() }),
});

export type OverviewStatsContract = z.infer<typeof overviewStatsSchema>;
export type PublicUserContract = z.infer<typeof publicUserSchema>;
export type UserContract = z.infer<typeof userSchema>;
export type FileContract = z.infer<typeof fileSchema>;
export type JobContract = z.infer<typeof jobSchema>;
export type NotificationContract = z.infer<typeof notificationSchema>;
