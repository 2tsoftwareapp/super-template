"use client";

import { CheckCheck, Send } from "lucide-react";
import { useState } from "react";
import { errorMessage, sendJson } from "@lean/next-bff/client";

import { ErrorRetry } from "@lean/ui/error-retry";
import { NotificationsList } from "@lean/ui/notifications-list";
import { PageHeader } from "@lean/ui/page-header";
import { Pager } from "@lean/ui/pager";
import { Button } from "@lean/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@lean/ui/primitives/dialog";
import { SkeletonRows } from "@lean/ui/skeleton-rows";
import { toast } from "@lean/ui/toast";
import { NotificationComposeForm } from "@/components/notifications/notification-compose-form";
import { useNotifications } from "@lean/ui/use-notifications";
import { StatusBadge } from "@/components/status-badge";

interface ToolbarProps {
  unread: number;
  onMarkAllRead: () => void;
  onSent: () => void;
}

function NotificationsToolbar({ unread, onMarkAllRead, onSent }: ToolbarProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-2">
      {unread > 0 ? (
        <Button variant="outline" size="sm" onClick={onMarkAllRead}>
          <CheckCheck />
          Mark all read
        </Button>
      ) : null}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm">
            <Send />
            Compose
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a notification</DialogTitle>
            <DialogDescription>It lands in the recipient's inbox immediately.</DialogDescription>
          </DialogHeader>
          <NotificationComposeForm
            onSent={() => {
              setOpen(false);
              onSent();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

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
    <main className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PageHeader title="Notifications" description="Your in-app inbox." />
          {meta.unread > 0 ? <StatusBadge status={`${meta.unread} UNREAD`} /> : null}
        </div>
        <NotificationsToolbar
          unread={meta.unread}
          onMarkAllRead={() => void markAllRead()}
          onSent={() => void load()}
        />
      </div>
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      <div className="rounded-lg border bg-card">
        <div className="p-4">
          {loading && items.length === 0 ? (
            <SkeletonRows rows={4} columns={2} />
          ) : (
            <NotificationsList items={items} onMarkRead={(id) => void markRead(id)} />
          )}
          <div className="pt-4">
            <Pager page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </div>
        </div>
      </div>
    </main>
  );
}
