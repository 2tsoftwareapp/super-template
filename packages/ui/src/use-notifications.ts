"use client";

import { useState } from "react";
import { errorMessage, sendJson } from "@lean/next-bff/client";
import { notificationsResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

const PAGE_SIZE = 20;
const EMPTY_META = { page: 1, total: 0, totalPages: 1, unread: 0 };

export function useNotifications() {
  const [page, setPage] = useState(1);
  const path = `/api/notifications?page=${page}&limit=${PAGE_SIZE}`;
  const { data, error, loading, reload, setError } = useApiResource(
    path,
    notificationsResponseSchema,
    "Could not load notifications",
  );

  async function markRead(id: string): Promise<void> {
    const response = await sendJson(`/api/notifications/${id}/read`, "PATCH");

    if (!response.ok) {
      setError(await errorMessage(response, "Could not mark the notification as read"));
      return;
    }

    await reload(true);
  }

  return {
    items: data?.data ?? [],
    meta: data?.meta ?? { ...EMPTY_META, page },
    loading,
    error,
    load: reload,
    markRead,
    setPage,
    setError,
  };
}
