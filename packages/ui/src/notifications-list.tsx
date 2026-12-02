"use client";

import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "./card";
import { cn } from "./cn";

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
    return <p className="text-sm text-muted-foreground">No notifications yet.</p>;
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
              <span className="mt-2 block text-xs">
                {new Date(item.createdAt).toLocaleString()}
              </span>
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
