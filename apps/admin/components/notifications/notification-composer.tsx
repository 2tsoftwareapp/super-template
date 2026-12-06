"use client";

import type { SendNotificationInput } from "./notification-actions";
import { NotificationComposeForm } from "./notification-compose-form";
import { useRecipientUsers } from "./use-recipient-users";

interface NotificationComposerProps {
  onSubmit: (values: SendNotificationInput) => Promise<string | null>;
}

/** Small feature container: owns recipient search while the screen owns the send outcome. */
export function NotificationComposer({ onSubmit }: NotificationComposerProps) {
  const recipients = useRecipientUsers();

  async function submit(values: SendNotificationInput): Promise<string | null> {
    const failure = await onSubmit(values);
    if (!failure) recipients.resetSearch();
    return failure;
  }

  return (
    <NotificationComposeForm
      recipients={{
        users: recipients.users,
        search: recipients.search,
        loading: recipients.loading,
        error: recipients.error,
        onSearchChange: recipients.setSearch,
      }}
      onSubmit={submit}
    />
  );
}
