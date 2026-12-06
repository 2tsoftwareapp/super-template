import { postJson } from "@lean/next-bff/client";
import type { JsonValue } from "@lean/next-bff/contracts";

export interface EnqueueJobInput {
  type: "demo.echo" | "demo.fail";
  payload: JsonValue;
}

/** Job mutations resolve to the error message to show, or null on success. */
export const enqueueJob = (input: EnqueueJobInput): Promise<string | null> =>
  postJson("/api/jobs", input);

export const retryJob = (id: string): Promise<string | null> =>
  postJson(`/api/jobs/${id}/retry`, {});
