"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { errorMessage, sendJson } from "@lean/next-bff/client";

import { Button, Label, TextField, nameField } from "@lean/ui";
import { useState } from "react";

export interface UserDetail {
  id: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
}

const schema = z.object({
  displayName: nameField,
  role: z.enum(["USER", "ADMIN"]),
});

type Values = z.infer<typeof schema>;

interface UserEditFormProps {
  user: UserDetail;
  onSaved: () => void;
  onBack: () => void;
}

export function UserEditForm({ user, onSaved, onBack }: UserEditFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: user.displayName, role: user.role as Values["role"] },
  });

  useEffect(() => {
    form.reset({ displayName: user.displayName, role: user.role as Values["role"] });
  }, [user, form]);

  async function submit(values: Values): Promise<void> {
    setError(null);
    setSaved(false);
    const response = await sendJson(`/api/users/${user.id}`, "PATCH", values);

    if (!response.ok) {
      setError(await errorMessage(response, "Could not save the user"));
      return;
    }

    setSaved(true);
    onSaved();
  }

  return (
    <form onSubmit={form.handleSubmit((v) => void submit(v))} className="grid gap-4">
      <TextField
        id="displayName"
        label="Display name"
        error={form.formState.errors.displayName?.message}
        {...form.register("displayName")}
      />
      <div className="grid gap-2">
        <Label htmlFor="role">Role</Label>
        <select
          id="role"
          className="h-9 rounded-md border bg-transparent px-3 text-sm"
          {...form.register("role")}
        >
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {saved ? <p className="text-sm text-muted-foreground">Saved.</p> : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving…" : "Save"}
        </Button>
        <Button type="button" variant="outline" onClick={onBack}>
          Back to users
        </Button>
      </div>
    </form>
  );
}
