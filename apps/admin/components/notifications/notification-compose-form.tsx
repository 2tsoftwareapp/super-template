"use client";

import { useEffect, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { errorMessage, sendJson, sessionFetch } from "@lean/next-bff/client";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Select,
  Textarea,
  TextField,
  toast,
} from "@lean/ui";

interface UserOption {
  id: string;
  email: string;
}

interface UsersResponse {
  data: UserOption[];
}

const schema = z.object({
  userId: z.string().uuid("Pick a user"),
  type: z.string().min(1, "Required"),
  title: z.string().min(1, "Required"),
  body: z.string().min(1, "Required"),
});

type Values = z.infer<typeof schema>;

const DEFAULT_VALUES: Values = { userId: "", type: "announcement", title: "", body: "" };

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

function RecipientSelect({ form, users }: { form: UseFormReturn<Values>; users: UserOption[] }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="userId">Recipient</Label>
      <Select
        id="userId"
        aria-invalid={form.formState.errors.userId ? true : undefined}
        {...form.register("userId")}
      >
        <option value="">Pick a user…</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.email}
          </option>
        ))}
      </Select>
      <FieldError message={form.formState.errors.userId?.message} />
    </div>
  );
}

function BodyField({ form }: { form: UseFormReturn<Values> }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="body">Body</Label>
      <Textarea
        id="body"
        rows={3}
        aria-invalid={form.formState.errors.body ? true : undefined}
        {...form.register("body")}
      />
      <FieldError message={form.formState.errors.body?.message} />
    </div>
  );
}

export function NotificationComposeForm({ onSent }: { onSent: () => void }) {
  const [users, setUsers] = useState<UserOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: DEFAULT_VALUES });

  useEffect(() => {
    void sessionFetch("/api/users?page=1&limit=100").then(async (response) => {
      if (response.ok) {
        setUsers(((await response.json()) as UsersResponse).data);
      }
    });
  }, []);

  async function submit(values: Values): Promise<void> {
    setError(null);
    const response = await sendJson("/api/notifications", "POST", values);

    if (!response.ok) {
      setError(await errorMessage(response, "Could not send the notification"));
      return;
    }

    toast.success(`Sent to ${users.find((u) => u.id === values.userId)?.email ?? "user"}`);
    form.reset(DEFAULT_VALUES);
    onSent();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send a notification</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit((v) => void submit(v))} className="grid gap-4">
          <RecipientSelect form={form} users={users} />
          <TextField
            id="type"
            label="Type"
            placeholder="e.g. announcement, billing.reminder"
            error={form.formState.errors.type?.message}
            {...form.register("type")}
          />
          <TextField
            id="title"
            label="Title"
            error={form.formState.errors.title?.message}
            {...form.register("title")}
          />
          <BodyField form={form} />
          <FieldError message={error ?? undefined} />
          <div>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Sending…" : "Send"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
