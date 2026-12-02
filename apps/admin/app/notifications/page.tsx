"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage, sendJson, sessionFetch } from "@lean/next-bff/client";

import {
  Button,
  ErrorRetry,
  NotificationsList,
  Pager,
  SkeletonRows,
  type NotificationItem,
  toast,
} from "@lean/ui";
import { PageHeader } from "@/components/page-header";
import { NotificationComposeForm } from "@/components/notifications/notification-compose-form";

interface ListResponse {
  data: NotificationItem[];
  meta: { page: number; total: number; totalPages: number; unread: number };
}

const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, unread: 0 });
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const response = await sessionFetch(`/api/notifications?page=${page}&limit=${PAGE_SIZE}`);

    if (!response.ok) {
      setLoading(false);
      setError("Could not load notifications");
      return;
    }

    const body = (await response.json()) as ListResponse;
    setItems(body.data);
    setMeta(body.meta);
    setError(null);
    setLoading(false);
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function markRead(id: string): Promise<void> {
    await sessionFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    await load();
  }

  async function markAllRead(): Promise<void> {
    const response = await sendJson("/api/notifications/read-all", "POST");

    if (!response.ok) {
      setError(await errorMessage(response, "Could not mark all as read"));
      return;
    }

    toast.success("All notifications marked as read");
    await load();
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Notifications" description={`${meta.unread} unread`} />
        {meta.unread > 0 ? (
          <Button variant="outline" size="sm" onClick={() => void markAllRead()}>
            Mark all read
          </Button>
        ) : null}
      </div>
      <NotificationComposeForm onSent={() => void load()} />
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      {loading && items.length === 0 ? (
        <SkeletonRows rows={4} columns={2} />
      ) : (
        <NotificationsList items={items} onMarkRead={(id) => void markRead(id)} />
      )}
      <Pager page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
    </main>
  );
}
