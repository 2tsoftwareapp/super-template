"use client";

import { useNotifications } from "@lean/next-bff/use-notifications";

import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { NotificationsList } from "@lean/ui/components/notifications/notifications-list";
import { Pager } from "@lean/ui/components/layout/pager";
import { Button } from "@lean/ui/primitives/button";
import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";
import { toast } from "@lean/ui/lib/toast";

export function NotificationsScreen() {
  const { items, meta, loading, error, reload, markRead, markAllRead, setPage } =
    useNotifications();

  async function markAll(): Promise<void> {
    if (await markAllRead()) {
      toast.success("All notifications marked as read");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">{meta.unread} unread.</p>
        </div>
        {meta.unread > 0 ? (
          <Button variant="outline" size="sm" onClick={() => void markAll()}>
            Mark all read
          </Button>
        ) : null}
      </div>
      {error ? <ErrorRetry message={error} onRetry={() => void reload()} /> : null}
      {loading && items.length === 0 ? (
        <SkeletonRows rows={4} columns={2} />
      ) : (
        <NotificationsList items={items} onMarkRead={(id) => void markRead(id)} />
      )}
      <Pager page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
    </div>
  );
}
