"use client";

import { errorMessage, sendJson } from "@lean/next-bff/client";

import { ErrorRetry } from "@lean/ui/error-retry";
import { NotificationsList } from "@lean/ui/notifications-list";
import { Pager } from "@lean/ui/pager";
import { Button } from "@lean/ui/primitives/button";
import { SkeletonRows } from "@lean/ui/skeleton-rows";
import { toast } from "@lean/ui/toast";
import { useNotifications } from "@lean/ui/use-notifications";

export default function NotificationsPage() {
  const { items, meta, loading, error, load, markRead, setPage, setError } = useNotifications();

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
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">{meta.unread} unread.</p>
        </div>
        {meta.unread > 0 ? (
          <Button variant="outline" size="sm" onClick={() => void markAllRead()}>
            Mark all read
          </Button>
        ) : null}
      </div>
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
