"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { returnPath } from "@lean/next-bff/client";

import { LoginForm } from "@lean/ui/login-form";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <LoginForm
      description="Use an admin account to open the console."
      onSuccess={() => {
        router.push(returnPath(searchParams.get("next"), "/"));
        router.refresh();
      }}
    />
  );
}
