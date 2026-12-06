"use client";

import { useRouter } from "next/navigation";
import { login } from "@lean/next-bff/auth-actions";
import { resolveReturnPath } from "@lean/next-bff/return-path";

import { LoginForm } from "@lean/ui/components/auth/login-form";

export function LoginScreen({ next }: { next: string | null }) {
  const router = useRouter();

  return (
    <LoginForm
      onSubmit={login}
      description="Use an admin account to open the console."
      onSuccess={() => {
        router.push(resolveReturnPath(next, "/"));
        router.refresh();
      }}
    />
  );
}
