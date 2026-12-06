"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormError } from "@lean/ui/components/feedback/form-error";
import { Button } from "@lean/ui/primitives/button";
import { nameField } from "@lean/ui/lib/schemas";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z.object({ displayName: nameField });

type Values = z.infer<typeof schema>;

interface ProfileFormProps {
  email: string;
  displayName: string;
  onSubmit: (values: Values) => Promise<string | null>;
}

export function ProfileForm({ email, displayName, onSubmit }: ProfileFormProps) {
  const [saved, setSaved] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { displayName },
  });

  const submit = form.handleSubmit(async (values) => {
    const failure = await onSubmit(values);
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    setSaved(true);
  });

  return (
    <form onSubmit={submit} className="grid max-w-sm gap-4">
      <TextField id="email" label="Email" value={email} disabled readOnly />
      <TextField
        id="display-name"
        label="Name"
        error={form.formState.errors.displayName?.message}
        {...form.register("displayName", { onChange: () => setSaved(false) })}
      />
      <FormError message={form.formState.errors.root?.message ?? null} />
      {saved ? <p className="text-sm text-muted-foreground">Saved.</p> : null}
      <Button type="submit" className="w-fit" disabled={form.formState.isSubmitting}>
        Save
      </Button>
    </form>
  );
}
