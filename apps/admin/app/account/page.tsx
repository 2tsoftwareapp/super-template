import { ChangePasswordForm } from "@lean/ui/change-password-form";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { PageHeader } from "@lean/ui/page-header";

export default function AccountPage() {
  return (
    <main className="space-y-4">
      <PageHeader title="Account" description="Settings for the admin you are signed in as." />
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </main>
  );
}
