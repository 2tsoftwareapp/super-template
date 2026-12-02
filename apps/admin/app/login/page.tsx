"use client";

import { useRouter } from "next/navigation";

import { LoginForm } from "@lean/ui";

export default function LoginPage() {
  const router = useRouter();

  return (
    <LoginForm
      description="Use an admin account to open the console."
      onSuccess={() => {
        router.push("/");
        router.refresh();
      }}
    />
  );
}
