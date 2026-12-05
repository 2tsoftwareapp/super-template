"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { AuthCard } from "@lean/ui/auth-card";
import { emailField, nameField, passwordField } from "@lean/ui/schemas";
import { TextField } from "@lean/ui/text-field";
import { postJson } from "@lean/next-bff/client";

const schema = z.object({
  displayName: nameField,
  email: emailField,
  password: passwordField,
});

type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: "", email: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const failure = await postJson("/api/auth/register", values);
    if (failure) {
      form.setError("root", { message: failure });
      return;
    }
    router.push("/account");
    router.refresh();
  });

  return (
    <AuthCard
      title="Create an account"
      description="It takes ten seconds."
      submitLabel="Create account"
      pending={form.formState.isSubmitting}
      error={form.formState.errors.root?.message ?? null}
      onSubmit={onSubmit}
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
