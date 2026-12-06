"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { USER_ROLES } from "@lean/next-bff/contracts";
import type { UserContract } from "@lean/next-bff/contracts";

import { FormError } from "@lean/ui/components/feedback/form-error";
import { Button } from "@lean/ui/primitives/button";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { nameField } from "@lean/ui/lib/schemas";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z.object({
  displayName: nameField,
  role: z.enum(USER_ROLES),
});

export type UserEditValues = z.infer<typeof schema>;

interface UserEditFormProps {
  user: UserContract;
  onSubmit: (values: UserEditValues) => Promise<string | null>;
  onBack: () => void;
}

export function UserEditForm({ user, onSubmit, onBack }: UserEditFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm<UserEditValues>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: user.displayName, role: user.role },
  });

  useEffect(() => {
    form.reset({ displayName: user.displayName, role: user.role });
  }, [user, form]);

  async function submit(values: UserEditValues): Promise<void> {
    setError(null);
    setSaved(false);
    const failure = await onSubmit(values);
    if (failure) {
      setError(failure);
      return;
    }
    setSaved(true);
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
        <NativeSelect id="role" {...form.register("role")}>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </NativeSelect>
      </div>
      <FormError message={error} />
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
