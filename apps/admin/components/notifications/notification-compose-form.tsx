"use client";

import { useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { UserContract } from "@lean/next-bff/contracts";

import { Button } from "@lean/ui/primitives/button";
import { Input } from "@lean/ui/primitives/input";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { Textarea } from "@lean/ui/primitives/textarea";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z.object({
  userId: z.string().uuid("Pick a user"),
  type: z.string().min(1, "Required"),
  title: z.string().min(1, "Required"),
  body: z.string().min(1, "Required"),
});

export type NotificationComposeValues = z.infer<typeof schema>;

const DEFAULT_VALUES: NotificationComposeValues = {
  userId: "",
  type: "announcement",
  title: "",
  body: "",
};

function FieldError({ id, message }: { id?: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  ) : null;
}

function recipientOptions(users: UserContract[], selected: UserContract | null): UserContract[] {
  return selected && !users.some((user) => user.id === selected.id) ? [selected, ...users] : users;
}

function RecipientStatus({
  loading,
  loadError,
  empty,
}: {
  loading: boolean;
  loadError: string | null;
  empty: boolean;
}) {
  if (loading) return <p className="text-xs text-muted-foreground">Searching users…</p>;
  if (loadError) return <p className="text-xs text-destructive">{loadError}</p>;
  if (empty) return <p className="text-xs text-muted-foreground">No users match this search.</p>;
  return null;
}

interface RecipientSelectProps {
  form: UseFormReturn<NotificationComposeValues>;
  users: UserContract[];
  selected: UserContract | null;
  search: string;
  loading: boolean;
  loadError: string | null;
  onSearchChange: (value: string) => void;
  onSelect: (user: UserContract | null) => void;
}

function RecipientSelect(props: RecipientSelectProps) {
  const { form, users, selected, search, loading, loadError, onSearchChange, onSelect } = props;
  const { onChange, ...registration } = form.register("userId");
  const options = recipientOptions(users, selected);
  const error = form.formState.errors.userId?.message;

  return (
    <div className="grid gap-2">
      <div className="grid gap-2">
        <Label htmlFor="recipient-search">Search recipients</Label>
        <Input
          id="recipient-search"
          type="search"
          placeholder="Email or name"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <Label htmlFor="userId">Recipient</Label>
      <NativeSelect
        id="userId"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "userId-error" : undefined}
        {...registration}
        onChange={(event) => {
          void onChange(event);
          const value = event.target.value;
          onSelect(options.find((user) => user.id === value) ?? null);
        }}
      >
        <option value="">Pick a user…</option>
        {options.map((user) => (
          <option key={user.id} value={user.id}>
            {user.email}
          </option>
        ))}
      </NativeSelect>
      <RecipientStatus loading={loading} loadError={loadError} empty={options.length === 0} />
      <FieldError id="userId-error" message={error} />
    </div>
  );
}

function BodyField({ form }: { form: UseFormReturn<NotificationComposeValues> }) {
  const error = form.formState.errors.body?.message;

  return (
    <div className="grid gap-2">
      <Label htmlFor="body">Body</Label>
      <Textarea
        id="body"
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "body-error" : undefined}
        {...form.register("body")}
      />
      <FieldError id="body-error" message={error} />
    </div>
  );
}

interface RecipientControls {
  users: UserContract[];
  search: string;
  loading: boolean;
  error: string | null;
  onSearchChange: (value: string) => void;
}

interface NotificationComposeFormProps {
  recipients: RecipientControls;
  onSubmit: (values: NotificationComposeValues) => Promise<string | null>;
}

export function NotificationComposeForm({ recipients, onSubmit }: NotificationComposeFormProps) {
  const [selected, setSelected] = useState<UserContract | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<NotificationComposeValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  });

  async function submit(values: NotificationComposeValues): Promise<void> {
    setError(null);
    const failure = await onSubmit(values);
    if (failure) {
      setError(failure);
      return;
    }
    form.reset(DEFAULT_VALUES);
    setSelected(null);
  }

  return (
    <form onSubmit={form.handleSubmit((v) => void submit(v))} className="grid gap-4">
      <RecipientSelect
        form={form}
        users={recipients.users}
        selected={selected}
        search={recipients.search}
        loading={recipients.loading}
        loadError={recipients.error}
        onSearchChange={recipients.onSearchChange}
        onSelect={setSelected}
      />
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
  );
}
