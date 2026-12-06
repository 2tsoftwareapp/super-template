"use client";

import { useState } from "react";

import { resolveMutationError, sendJson } from "./client";
import { notificationsResponseSchema } from "./contracts";
import { createEmptyPageMeta } from "./page-meta";
import { useApiResource } from "./use-api-resource";

const PAGE_SIZE = 20;

/** Notification inbox resource and mutations shared by web and admin. */
export function useNotifications() {
  const [page, setPage] = useState(1);
  const path = `/api/notifications?page=${page}&limit=${PAGE_SIZE}`;
  const { data, error, loading, reload, setError } = useApiResource(
    path,
    notificationsResponseSchema,
    "Could not load notifications",
  );

  async function applyMutation(path: string, method: string, fallback: string): Promise<boolean> {
    const failure = await resolveMutationError(sendJson(path, method), fallback);
    if (failure) {
      setError(failure);
      return false;
    }
    await reload(true);
    return true;
  }

  return {
    items: data?.data ?? [],
    meta: data?.meta ?? { ...createEmptyPageMeta(page), unread: 0 },
    loading,
    error,
    reload,
    markRead: (id: string) =>
      applyMutation(
        `/api/notifications/${id}/read`,
        "PATCH",
        "Could not mark the notification as read",
      ),
    markAllRead: () =>
      applyMutation("/api/notifications/read-all", "POST", "Could not mark all as read"),
    setPage,
    setError,
  };
}
