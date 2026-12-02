"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { postJson } from "@lean/next-bff/client";

import { AuthCard } from "./auth-card";
import { emailField } from "./schemas";
import { TextField } from "./text-field";

const schema = z.object({
  email: emailField,
  password: z.string().min(8, "At least 8 characters"),
});

type Values = z.infer<typeof schema>;

/** Dev convenience: prefill the seeded admin. Production builds always start empty. */
const seed =
  process.env.NODE_ENV === "development"
    ? { email: "admin@example.local", password: "ChangeMe123!" }
    : { email: "", password: "" };

interface LoginFormProps {
  description: string;
  /** Called after the BFF has set the session cookies; the page redirects. */
  onSuccess: () => void;
  footer?: ReactNode;
}

/** The one email+password sign-in form, shared by web and admin. */
export function LoginForm({ description, onSuccess, footer }: LoginFormProps) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: seed,
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const failure = await postJson("/api/auth/login", values);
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
      onSubmit={onSubmit}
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
