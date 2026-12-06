"use client";

import { useRouter } from "next/navigation";
import { changePassword, logout, updateProfile } from "@lean/next-bff/auth-actions";
import { useCurrentUser } from "@lean/next-bff/use-current-user";

import { ChangePasswordForm } from "@lean/ui/change-password-form";
import { ErrorRetry } from "@lean/ui/error-retry";
import { Button } from "@lean/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { toast } from "@lean/ui/toast";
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
    return (
      <main className="mx-auto max-w-3xl p-6">
        <ErrorRetry message={error} onRetry={() => void reload()} />
      </main>
    );
  }

  if (!me) {
    return <main className="mx-auto max-w-3xl p-6 text-muted-foreground">Loading…</main>;
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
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
    </main>
  );
}
