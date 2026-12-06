"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthCard } from "@lean/ui/components/auth/auth-card";
import { emailField } from "@lean/ui/lib/schemas";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z.object({ email: emailField });

type Values = z.infer<typeof schema>;

interface ForgotPasswordFormProps {
  onSubmit: (email: string) => Promise<string | null>;
}

export function ForgotPasswordForm({ onSubmit }: ForgotPasswordFormProps) {
  const [sent, setSent] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    const failure = await onSubmit(values.email);
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    setSent(true);
  });

  return (
    <AuthCard
      title="Forgot your password?"
      description="We mail you a link to choose a new one. It works once, for one hour."
      submitLabel="Send reset link"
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
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      {sent ? (
        <p role="status" className="text-sm text-muted-foreground">
          If an account exists for {form.getValues("email")}, a reset link is on its way. Locally,
          open Mailpit at http://localhost:8025.
        </p>
      ) : null}
    </AuthCard>
  );
}
