"use client";

import { forgotPassword } from "@lean/next-bff/auth-actions";

import { ForgotPasswordForm } from "./forgot-password-form";

export function ForgotPasswordScreen() {
  return <ForgotPasswordForm onSubmit={forgotPassword} />;
}
