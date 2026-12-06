"use client";

import { useRouter } from "next/navigation";
import { changePassword, logout, updateProfile } from "@lean/next-bff/auth-actions";
import { useCurrentUser } from "@lean/next-bff/use-current-user";

import { ChangePasswordForm } from "@lean/ui/components/auth/change-password-form";
import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { Button } from "@lean/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { toast } from "@lean/ui/lib/toast";
import { ProfileForm } from "@/components/account/profile-form";

export function AccountScreen() {
  const router = useRouter();
  const { user: me, error, reload } = useCurrentUser();

  async function signOut(): Promise<void> {
    const failure = await logout();
    if (failure) {
      toast.error(failure);
      return;
    }
    router.push("/");
    router.refresh();
  }

  async function submitProfile(values: { displayName: string }): Promise<string | null> {
    const failure = await updateProfile(values);
    if (!failure) await reload();
    return failure;
  }

  if (error) {
    return <ErrorRetry message={error} onRetry={() => void reload()} />;
  }

  if (!me) {
    return <p className="text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Your account</h1>
        <Button variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm email={me.email} displayName={me.displayName} onSubmit={submitProfile} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm onSubmit={changePassword} />
        </CardContent>
      </Card>
    </div>
  );
}
