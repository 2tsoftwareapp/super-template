"use client";

import { errorMessage, sendJson } from "@lean/next-bff/client";
import { toast } from "@lean/ui/toast";

import type { NewUser } from "@/components/users/user-create-form";
import type { User } from "@/components/users/users-table";

interface UserActions {
  create: (user: NewUser) => Promise<boolean>;
  toggleStatus: (user: User) => void;
  remove: (user: User) => void;
}

export function useUserActions(
  load: () => Promise<void>,
  setError: (message: string | null) => void,
): UserActions {
  async function run(
    request: Promise<Response>,
    fallback: string,
    success: string,
  ): Promise<boolean> {
    setError(null);
    const response = await request;
    if (!response.ok) {
      setError(await errorMessage(response, fallback));
      return false;
    }

    toast.success(success);
    await load();
    return true;
  }

  return {
    create: (user) =>
      run(
        sendJson("/api/users", "POST", user),
        "Could not create the user",
        `Created ${user.email}`,
      ),
    toggleStatus: (user) =>
      void run(
        sendJson(`/api/users/${user.id}/status`, "PATCH", {
          status: user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE",
        }),
        "Could not change the status",
        user.status === "ACTIVE" ? `Blocked ${user.email}` : `Activated ${user.email}`,
      ),
    remove: (user) =>
      void run(
        sendJson(`/api/users/${user.id}`, "DELETE"),
        "Could not delete the user",
        `Deleted ${user.email}`,
      ),
  };
}
