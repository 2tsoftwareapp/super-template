import type { Metadata } from "next";

import { firstSearchParam } from "@lean/next-bff/search-params";

import { LoginScreen } from "@/components/auth/login-screen";

export const metadata: Metadata = { title: "Sign in" };

interface Props {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: Props) {
  const { next } = await searchParams;

  return <LoginScreen next={firstSearchParam(next) ?? null} />;
}
