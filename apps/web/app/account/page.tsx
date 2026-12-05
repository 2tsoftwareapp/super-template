"use client";

import { useRouter } from "next/navigation";
import { meResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

import { ChangePasswordForm } from "@lean/ui/change-password-form";
import { ErrorRetry } from "@lean/ui/error-retry";
import { Button } from "@lean/ui/primitives/button";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { ProfileForm } from "@/components/account/profile-form";

interface Me {
  email: string;
  displayName: string;
  role: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { data, error, reload } = useApiResource(
    "/api/auth/me",
    meResponseSchema,
    "Could not load account",
  );
  const me: Me | null = data?.data ?? null;

  async function signOut(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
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
          <ProfileForm email={me.email} displayName={me.displayName} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>
    </main>
  );
}
