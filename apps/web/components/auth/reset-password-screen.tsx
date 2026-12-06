"use client";

import { resetPassword } from "@lean/next-bff/auth-actions";

import { ResetPasswordForm } from "./reset-password-form";

export function ResetPasswordScreen({ token }: { token: string }) {
  return <ResetPasswordForm token={token} onSubmit={resetPassword} />;
}
