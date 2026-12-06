import type { Metadata } from "next";

import { firstSearchParam } from "@lean/next-bff/search-params";
import { ResetPasswordScreen } from "@/components/auth/reset-password-screen";

export const metadata: Metadata = { title: "Reset password" };

interface Props {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;

  return <ResetPasswordScreen token={firstSearchParam(token) ?? ""} />;
}
