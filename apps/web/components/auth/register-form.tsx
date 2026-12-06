"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthCard } from "@lean/ui/components/auth/auth-card";
import { emailField, nameField, passwordField } from "@lean/ui/lib/schemas";
import { TextField } from "@lean/ui/components/forms/text-field";

const schema = z.object({
  displayName: nameField,
  email: emailField,
  password: passwordField,
});

export type RegisterValues = z.infer<typeof schema>;

interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => Promise<string | null>;
}

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const form = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: "", email: "", password: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    const failure = await onSubmit(values);
    if (failure) {
      form.setError("root", { message: failure });
    }
  });

  return (
    <AuthCard
      title="Create an account"
      description="It takes ten seconds."
      submitLabel="Create account"
      pending={form.formState.isSubmitting}
      error={form.formState.errors.root?.message ?? null}
      onSubmit={submit}
      footer={
        <Link href="/login" className="underline-offset-4 hover:underline">
          Already have an account? Sign in
        </Link>
      }
    >
      <TextField
        id="name"
        label="Name"
        autoComplete="name"
        error={form.formState.errors.displayName?.message}
        {...form.register("displayName")}
      />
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
        label="Password (8+ characters)"
        type="password"
        autoComplete="new-password"
        error={form.formState.errors.password?.message}
        {...form.register("password")}
      />
    </AuthCard>
  );
}
