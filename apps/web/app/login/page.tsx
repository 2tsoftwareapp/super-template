"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { returnPath } from "@lean/next-bff/client";

import { LoginForm } from "@lean/ui/login-form";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <LoginForm
      description="Welcome back."
      onSuccess={() => {
        router.push(returnPath(searchParams.get("next"), "/account"));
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
