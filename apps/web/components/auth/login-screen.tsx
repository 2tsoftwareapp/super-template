"use client";

import Link from "next/link";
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
      description="Welcome back."
      onSuccess={() => {
        router.push(resolveReturnPath(searchParams.get("next"), "/account"));
        router.refresh();
      }}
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
    />
  );
}
