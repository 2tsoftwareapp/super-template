"use client";

import { useParams, useRouter } from "next/navigation";
import { userResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

import { FormError } from "@lean/ui/form-error";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { PageHeader } from "@lean/ui/page-header";
import { UserEditForm, type UserDetail } from "@/components/users/user-edit-form";

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, error, reload } = useApiResource(
    `/api/users/${params.id}`,
    userResponseSchema,
    "Could not load the user",
  );
  const user: UserDetail | null = data?.data ?? null;
  const load = reload;

  if (!user && !error) {
    return <main className="p-2">Loading…</main>;
  }

  return (
    <main className="space-y-4">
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
