"use client";

import { useEffect, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { errorMessage, sendJson } from "@lean/next-bff/client";
import { usersResponseSchema, type UserContract } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

import { Button } from "@lean/ui/primitives/button";
import { Input } from "@lean/ui/primitives/input";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { Textarea } from "@lean/ui/primitives/textarea";
import { TextField } from "@lean/ui/text-field";
import { toast } from "@lean/ui/toast";

const schema = z.object({
  userId: z.string().uuid("Pick a user"),
  type: z.string().min(1, "Required"),
  title: z.string().min(1, "Required"),
  body: z.string().min(1, "Required"),
});

type Values = z.infer<typeof schema>;

const DEFAULT_VALUES: Values = { userId: "", type: "announcement", title: "", body: "" };
const RECIPIENT_LIMIT = 20;
const SEARCH_DELAY_MS = 250;

function recipientPath(search: string): string {
  const query = new URLSearchParams({ page: "1", limit: String(RECIPIENT_LIMIT) });
  if (search.trim()) query.set("search", search.trim());
  return `/api/users?${query}`;
}

function useRecipientUsers() {
  const [search, setSearch] = useState("");
  const [path, setPath] = useState(() => recipientPath(""));
  const { data, error, loading } = useApiResource(
    path,
    usersResponseSchema,
    "Could not load users",
  );

  useEffect(() => {
    const timer = setTimeout(() => setPath(recipientPath(search)), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  return {
    users: data?.data ?? [],
    search,
    setSearch,
    resetSearch: () => setSearch(""),
    error,
    loading,
  };
}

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
  form: UseFormReturn<Values>;
  users: UserContract[];
  selected: UserContract | null;
  search: string;
  loading: boolean;
  loadError: string | null;
  onSearch: (value: string) => void;
  onSelect: (user: UserContract | null) => void;
}

function RecipientSelect(props: RecipientSelectProps) {
  const { form, users, selected, search, loading, loadError, onSearch, onSelect } = props;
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
          onChange={(event) => onSearch(event.target.value)}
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

function BodyField({ form }: { form: UseFormReturn<Values> }) {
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

export function NotificationComposeForm({ onSent }: { onSent: () => void }) {
  const recipients = useRecipientUsers();
  const [selected, setSelected] = useState<UserContract | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: DEFAULT_VALUES });

  async function submit(values: Values): Promise<void> {
    setError(null);
    const response = await sendJson("/api/notifications", "POST", values);

    if (!response.ok) {
      setError(await errorMessage(response, "Could not send the notification"));
      return;
    }

    toast.success(`Sent to ${selected?.email ?? "user"}`);
    form.reset(DEFAULT_VALUES);
    setSelected(null);
    recipients.resetSearch();
    onSent();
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
        onSearch={recipients.setSearch}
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
