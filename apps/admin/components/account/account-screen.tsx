"use client";

import { changePassword } from "@lean/next-bff/auth-actions";

import { ChangePasswordForm } from "@lean/ui/change-password-form";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { PageHeader } from "@lean/ui/page-header";

export function AccountScreen() {
  return (
    <main className="space-y-4">
      <PageHeader title="Account" description="Settings for the admin you are signed in as." />
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm onSubmit={changePassword} />
        </CardContent>
      </Card>
    </main>
  );
}
