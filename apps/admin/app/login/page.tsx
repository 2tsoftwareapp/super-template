"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AuthCard, TextField, useFormAction } from "@lean/ui";
import { postJson } from "@lean/next-bff/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const form = useFormAction(async () => {
    const failure = await postJson("/api/auth/login", { email, password });
    if (!failure) {
      router.push("/");
      router.refresh();
    }
    return failure;
  });

  return (
    <AuthCard
      title="Sign in"
      description="Use an admin account to open the console."
      submitLabel="Sign in"
      {...form}
      onSubmit={form.submit}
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
