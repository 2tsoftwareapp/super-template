"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthCard } from "./auth-card";
import { emailField } from "../../lib/schemas";
import { TextField } from "../forms/text-field";

const schema = z.object({
  email: emailField,
  password: z.string().min(8, "At least 8 characters"),
});

export type LoginValues = z.infer<typeof schema>;

interface LoginFormProps {
  description: string;
  /** Performs sign-in transport; resolves to an error message or null on success. */
  onSubmit: (values: LoginValues) => Promise<string | null>;
  /** Called after the BFF has set the session cookies; the page redirects. */
  onSuccess: () => void;
  footer?: ReactNode;
}

/** The one email+password sign-in form, shared by web and admin. */
export function LoginForm({ description, onSubmit, onSuccess, footer }: LoginFormProps) {
  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    const failure = await onSubmit(values);
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    onSuccess();
  });

  return (
    <AuthCard
      title="Sign in"
      description={description}
      submitLabel="Sign in"
      pending={form.formState.isSubmitting}
      error={form.formState.errors.root?.message ?? null}
      onSubmit={submit}
      footer={footer}
    >
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={form.formState.errors.password?.message}
        {...form.register("password")}
      />
    </AuthCard>
  );
}
