"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthCard } from "@lean/ui/components/auth/auth-card";
import { passwordField } from "@lean/ui/lib/schemas";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z
  .object({
    password: passwordField,
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    message: "The passwords do not match",
    path: ["confirm"],
  });

type Values = z.infer<typeof schema>;

interface ResetPasswordFormProps {
  token: string;
  onSubmit: (values: { token: string; password: string }) => Promise<string | null>;
}

export function ResetPasswordForm({ token, onSubmit }: ResetPasswordFormProps) {
  const [done, setDone] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    const failure = await onSubmit({ token, password: values.password });
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    setDone(true);
  });

  return (
    <AuthCard
      title="Choose a new password"
      description="Every device signed in to this account is signed out."
      submitLabel="Set password"
      pending={form.formState.isSubmitting}
      error={form.formState.errors.root?.message ?? null}
      onSubmit={submit}
      footer={
        <Link href="/login" className="underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <TextField
        id="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={form.formState.errors.password?.message}
        {...form.register("password")}
      />
      <TextField
        id="confirm"
        label="Repeat new password"
        type="password"
        autoComplete="new-password"
        error={form.formState.errors.confirm?.message}
        {...form.register("confirm")}
      />
      {done ? (
        <p role="status" className="text-sm text-muted-foreground">
          Password updated. You can sign in now.
        </p>
      ) : null}
    </AuthCard>
  );
}
