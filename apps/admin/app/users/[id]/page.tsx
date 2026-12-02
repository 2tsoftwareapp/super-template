"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { sessionFetch } from "@lean/next-bff/client";

import { Card, CardContent, CardHeader, CardTitle, FormError } from "@lean/ui";
import { PageHeader } from "@/components/page-header";
import { UserEditForm, type UserDetail } from "@/components/users/user-edit-form";

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await sessionFetch(`/api/users/${params.id}`);

    if (!response.ok) {
      setError("Could not load the user");
      return;
    }

    const body = (await response.json()) as { data: UserDetail };
    setUser(body.data);
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!user && !error) {
    return <main className="mx-auto w-full max-w-2xl p-6">Loading…</main>;
  }

  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 p-6">
      <PageHeader title={user?.email ?? "User"} description="Edit the display name and role." />
      <FormError message={error} />
      {user ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit user</CardTitle>
          </CardHeader>
          <CardContent>
            <UserEditForm
              user={user}
              onSaved={() => void load()}
              onBack={() => router.push("/users")}
            />
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}
