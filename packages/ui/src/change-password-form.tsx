"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { postJson } from "@lean/next-bff/client";

import { Button } from "./ui/button";
import { FormError } from "./form-error";
import { passwordField } from "./schemas";
import { TextField } from "./text-field";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordField,
    confirm: z.string(),
  })
  .refine((values) => values.newPassword === values.confirm, {
    message: "The new passwords do not match",
    path: ["confirm"],
  });

type Values = z.infer<typeof schema>;

const EMPTY: Values = { currentPassword: "", newPassword: "", confirm: "" };

export function ChangePasswordForm() {
  const [done, setDone] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const { currentPassword, newPassword } = values;
    const failure = await postJson("/api/auth/change-password", { currentPassword, newPassword });
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    form.reset(EMPTY);
    setDone(true);
  });

  return (
    <form onSubmit={onSubmit} className="grid max-w-sm gap-4">
      <TextField
        id="current-password"
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={form.formState.errors.currentPassword?.message}
        {...form.register("currentPassword")}
      />
      <TextField
        id="new-password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={form.formState.errors.newPassword?.message}
        {...form.register("newPassword")}
      />
      <TextField
        id="confirm-password"
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        error={form.formState.errors.confirm?.message}
        {...form.register("confirm")}
      />
      <FormError message={form.formState.errors.root?.message ?? null} />
      {done ? (
        <p role="status" className="text-sm text-muted-foreground">
          Password changed. Every other device has been signed out.
        </p>
      ) : null}
      <Button type="submit" className="w-fit" disabled={form.formState.isSubmitting}>
        Change password
      </Button>
    </form>
  );
}
