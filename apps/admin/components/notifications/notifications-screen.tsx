"use client";

import { CheckCheck, Send } from "lucide-react";
import { useState } from "react";
import { useNotifications } from "@lean/next-bff/use-notifications";

import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { NotificationsList } from "@lean/ui/components/notifications/notifications-list";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { WorkspacePageHeader, WorkspacePagination } from "@/components/workspace-layout";
import { Button } from "@lean/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@lean/ui/primitives/dialog";
import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";
import { toast } from "@lean/ui/lib/toast";
import { StatusBadge } from "@/components/status-badge";
import { sendNotification, type SendNotificationInput } from "./notification-actions";
import { NotificationComposer } from "./notification-composer";

interface ToolbarProps {
  unread: number;
  onMarkAllRead: () => void;
  onSendNotification: (values: SendNotificationInput) => Promise<string | null>;
}

function NotificationsToolbar({ unread, onMarkAllRead, onSendNotification }: ToolbarProps) {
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
          <NotificationComposer
            onSubmit={async (values) => {
              const failure = await onSendNotification(values);
              if (!failure) setOpen(false);
              return failure;
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function NotificationsScreen() {
  const { items, meta, loading, error, reload, markRead, markAllRead, setPage } =
    useNotifications();

  async function markAll(): Promise<void> {
    if (await markAllRead()) {
      toast.success("All notifications marked as read");
    }
  }

  async function submitSend(values: SendNotificationInput): Promise<string | null> {
    const failure = await sendNotification(values);
    if (failure) return failure;
    toast.success("Notification sent");
    await reload();
    return null;
  }

  return (
    <div className="space-y-4">
      <WorkspacePageHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PageHeader
              title="Notifications"
              description="Keep up with workspace updates and send a message to your team."
            />
            {meta.unread > 0 ? <StatusBadge status={`${meta.unread} UNREAD`} /> : null}
          </div>
          <NotificationsToolbar
            unread={meta.unread}
            onMarkAllRead={() => void markAll()}
            onSendNotification={submitSend}
          />
        </div>
      </WorkspacePageHeader>
      {error ? <ErrorRetry message={error} onRetry={() => void reload()} /> : null}
      <div className="rounded-lg border bg-card">
        <div className="p-4">
          {loading && items.length === 0 ? (
            <SkeletonRows rows={4} columns={2} />
          ) : (
            <NotificationsList items={items} onMarkRead={(id) => void markRead(id)} />
          )}
          <WorkspacePagination meta={meta} loading={loading} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
