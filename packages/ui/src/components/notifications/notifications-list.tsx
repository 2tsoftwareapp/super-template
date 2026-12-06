"use client";

import { BellOff } from "lucide-react";

import { Badge } from "../../ui/badge";
import { EmptyState } from "../feedback/empty-state";
import { Button } from "../../ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { cn } from "cn";
import { Time } from "../layout/relative-time";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

interface NotificationsListProps {
  items: NotificationItem[];
  onMarkRead: (id: string) => void;
}

export function NotificationsList({ items, onMarkRead }: NotificationsListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={BellOff}
        title="No notifications yet"
        description="When someone sends you a message it appears here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <Card key={item.id} className={cn(item.readAt && "opacity-60")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {item.title}
              <Badge variant="secondary">{item.type}</Badge>
            </CardTitle>
            <CardDescription>
              {item.body}
              <Time iso={item.createdAt} className="mt-2 block text-xs" />
            </CardDescription>
            <CardAction>
              {item.readAt ? (
                <Badge variant="outline">Read</Badge>
              ) : (
                <Button variant="outline" size="sm" onClick={() => onMarkRead(item.id)}>
                  Mark read
                </Button>
              )}
            </CardAction>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
