"use client";

import { useRouter } from "next/navigation";

import { FormError } from "@lean/ui/components/feedback/form-error";
import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { toast } from "@lean/ui/lib/toast";
import { WorkspacePageHeader } from "@/components/workspace-layout";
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
    return <div>Loading…</div>;
  }

  return (
    <div className="space-y-4">
      <WorkspacePageHeader>
        <PageHeader title={user?.email ?? "User"} description="Edit the display name and role." />
      </WorkspacePageHeader>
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
    </div>
  );
}
