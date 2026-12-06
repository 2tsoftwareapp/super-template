import { postJson } from "@lean/next-bff/client";

export interface CreateUserInput {
  email: string;
  displayName: string;
  password: string;
  role: "USER" | "ADMIN";
}

export interface UpdateUserInput {
  displayName: string;
  role: "USER" | "ADMIN";
}

/** User mutations resolve to the error message to show, or null on success. */
export const createUser = (input: CreateUserInput): Promise<string | null> =>
  postJson("/api/users", input);

export const updateUser = (id: string, input: UpdateUserInput): Promise<string | null> =>
  postJson(`/api/users/${id}`, input, "PATCH");

export const setUserStatus = (id: string, status: "ACTIVE" | "BLOCKED"): Promise<string | null> =>
  postJson(`/api/users/${id}/status`, { status }, "PATCH");

export const deleteUser = (id: string): Promise<string | null> =>
  postJson(`/api/users/${id}`, undefined, "DELETE");
