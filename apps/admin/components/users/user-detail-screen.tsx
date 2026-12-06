"use client";

import { useRouter } from "next/navigation";

import { FormError } from "@lean/ui/form-error";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { PageHeader } from "@lean/ui/page-header";
import { toast } from "@lean/ui/toast";
import { updateUser } from "./user-actions";
import { UserEditForm, type UserEditValues } from "./user-edit-form";
import { useUserDetail } from "./use-user-detail";

export function UserDetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const { user, error, reload } = useUserDetail(id);

  async function submit(values: UserEditValues): Promise<string | null> {
    if (!user) return "Could not load the user";
    const failure = await updateUser(user.id, values);
    if (failure) return failure;
    toast.success(`Saved ${user.email}`);
    await reload();
    return null;
  }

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
            <UserEditForm user={user} onSubmit={submit} onBack={() => router.push("/users")} />
          </CardContent>
        </Card>
      ) : null}
    </main>
  );
}
