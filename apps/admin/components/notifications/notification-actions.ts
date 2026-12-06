import { postJson } from "@lean/next-bff/client";

export interface SendNotificationInput {
  userId: string;
  type: string;
  title: string;
  body: string;
}

/** Notification mutations resolve to the error message to show, or null on success. */
export const sendNotification = (input: SendNotificationInput): Promise<string | null> =>
  postJson("/api/notifications", input);
