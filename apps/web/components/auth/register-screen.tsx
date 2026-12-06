"use client";

import { useRouter } from "next/navigation";
import { register } from "@lean/next-bff/auth-actions";

import { RegisterForm, type RegisterValues } from "./register-form";

export function RegisterScreen() {
  const router = useRouter();

  async function submit(values: RegisterValues): Promise<string | null> {
    const failure = await register(values);
    if (failure) return failure;
    router.push("/account");
    router.refresh();
    return null;
  }

  return <RegisterForm onSubmit={submit} />;
}
