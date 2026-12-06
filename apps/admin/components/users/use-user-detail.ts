"use client";

import { userResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

/** One user editable by an admin. */
export function useUserDetail(id: string) {
  const { data, error, loading, reload } = useApiResource(
    `/api/users/${id}`,
    userResponseSchema,
    "Could not load the user",
  );

  return {
    user: data?.data ?? null,
    error,
    loading,
    reload,
  };
}
