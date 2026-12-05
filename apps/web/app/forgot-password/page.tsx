"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthCard } from "@lean/ui/auth-card";
import { emailField } from "@lean/ui/schemas";
import { TextField } from "@lean/ui/text-field";
import { postJson } from "@lean/next-bff/client";

const schema = z.object({ email: emailField });

type Values = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const failure = await postJson("/api/auth/forgot-password", values);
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
      onSubmit={onSubmit}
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
