"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { LoginForm } from "@lean/ui";

export default function LoginPage() {
  const router = useRouter();

  return (
    <LoginForm
      description="Welcome back."
      onSuccess={() => {
        router.push("/account");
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
