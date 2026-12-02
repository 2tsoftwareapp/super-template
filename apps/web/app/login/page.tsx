"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AuthCard, useFormAction, TextField } from "@lean/ui";
import { postJson } from "@lean/next-bff/client";

export default function LoginPage() {
  const router = useRouter();
  // Dev convenience: prefill the seeded admin. Production builds always start empty.
  const prefill = process.env.NODE_ENV === "development";
  const [email, setEmail] = useState(prefill ? "admin@example.local" : "");
  const [password, setPassword] = useState(prefill ? "ChangeMe123!" : "");
  const form = useFormAction(async () => {
    const failure = await postJson("/api/auth/login", { email, password });
    if (!failure) {
      router.push("/account");
      router.refresh();
    }
    return failure;
  });

  return (
    <AuthCard
      title="Sign in"
      description="Welcome back."
      submitLabel="Sign in"
      {...form}
      onSubmit={form.submit}
      footer={
        <>
          <Link href="/register" className="underline-offset-4 hover:underline">
            Create an account
          </Link>
          <Link href="/forgot-password" className="underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </>
      }
    >
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
    </AuthCard>
  );
}
