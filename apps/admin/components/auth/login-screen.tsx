"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { login } from "@lean/next-bff/auth-actions";
import { resolveReturnPath } from "@lean/next-bff/return-path";

import { LoginForm } from "@lean/ui/login-form";

export function LoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <LoginForm
      onSubmit={login}
      description="Use an admin account to open the console."
      onSuccess={() => {
        router.push(resolveReturnPath(searchParams.get("next"), "/"));
        router.refresh();
      }}
    />
  );
}
