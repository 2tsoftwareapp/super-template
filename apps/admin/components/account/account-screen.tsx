"use client";

import { changePassword } from "@lean/next-bff/auth-actions";

import { ChangePasswordForm } from "@lean/ui/components/auth/change-password-form";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { WorkspacePageHeader } from "@/components/workspace-layout";

export function AccountScreen() {
  return (
    <div className="space-y-4">
      <WorkspacePageHeader>
        <PageHeader title="Account" description="Settings for the admin you are signed in as." />
      </WorkspacePageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm onSubmit={changePassword} />
        </CardContent>
      </Card>
    </div>
  );
}
