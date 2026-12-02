"use client";

import { useCallback, useEffect, useState } from "react";
import { sessionFetch } from "@lean/next-bff/client";

import { FormError, NotificationsList, type NotificationItem } from "@lean/ui";

interface ListResponse {
  data: NotificationItem[];
  meta: { total: number; unread: number };
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await sessionFetch("/api/notifications?page=1&limit=20");

    if (!response.ok) {
      setError("Could not load notifications");
      return;
    }

    const body = (await response.json()) as ListResponse;
    setItems(body.data);
    setUnread(body.meta.unread);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function markRead(id: string): Promise<void> {
    await sessionFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    await load();
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">{unread} unread</p>
      </div>
      <FormError message={error} />
      <NotificationsList items={items} onMarkRead={(id) => void markRead(id)} />
    </main>
  );
}
