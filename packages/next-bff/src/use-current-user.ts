"use client";

import { meResponseSchema } from "./contracts";
import { useApiResource } from "./use-api-resource";

/** Current signed-in principal from the app's BFF session routes. */
export function useCurrentUser() {
  const { data, error, loading, reload } = useApiResource(
    "/api/auth/me",
    meResponseSchema,
    "Account unavailable",
  );

  return {
    user: data?.data ?? null,
    error,
    loading,
    reload,
  };
}
