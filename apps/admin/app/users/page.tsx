"use client";

import { useState } from "react";
import { errorMessage, sendJson } from "@lean/next-bff/client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ErrorRetry,
  Input,
  Pager,
  SkeletonRows,
  toast,
} from "@lean/ui";
import { PageHeader } from "@/components/page-header";
import { UserCreateForm, type NewUser } from "@/components/users/user-create-form";
import { useUserList } from "@/components/users/use-user-list";
import { UsersTable, type User } from "@/components/users/users-table";

interface ListMeta {
  page: number;
  total: number;
  totalPages: number;
}

function UserListCard({
  search,
  onSearch,
  users,
  meta,
  loading,
  onToggleStatus,
  onDelete,
  onPage,
}: {
  search: string;
  onSearch: (value: string) => void;
  users: User[];
  meta: ListMeta;
  loading: boolean;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
  onPage: (page: number) => void;
}) {
  return (
    <Card>
      <CardContent className="space-y-4">
        <Input
          type="search"
          aria-label="Search users"
          placeholder="Search by email or name"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
        {loading && users.length === 0 ? (
          <SkeletonRows rows={5} columns={5} />
        ) : (
          <UsersTable users={users} onToggleStatus={onToggleStatus} onDelete={onDelete} />
        )}
        <Pager page={meta.page} totalPages={meta.totalPages} onChange={onPage} />
      </CardContent>
    </Card>
  );
}

function NewUserCard({ onCreate }: { onCreate: (user: NewUser) => Promise<boolean> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>New user</CardTitle>
      </CardHeader>
      <CardContent>
        <UserCreateForm onCreate={onCreate} />
      </CardContent>
    </Card>
  );
}

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { users, meta, loading, load, changePage } = useUserList(search, setError);

  async function run(
    request: Promise<Response>,
    fallback: string,
    success: string,
  ): Promise<boolean> {
    setError(null);
    const response = await request;

    if (!response.ok) {
      setError(await errorMessage(response, fallback));
      return false;
    }

    toast.success(success);
    await load();
    return true;
  }

  const create = (user: NewUser) =>
    run(sendJson("/api/users", "POST", user), "Could not create the user", `Created ${user.email}`);

  const toggleStatus = (user: User) =>
    void run(
      sendJson(`/api/users/${user.id}/status`, "PATCH", {
        status: user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE",
      }),
      "Could not change the status",
      user.status === "ACTIVE" ? `Blocked ${user.email}` : `Activated ${user.email}`,
    );

  const remove = (user: User) =>
    void run(
      sendJson(`/api/users/${user.id}`, "DELETE"),
      "Could not delete the user",
      `Deleted ${user.email}`,
    );

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <PageHeader
        title={`Users (${meta.total})`}
        description="Accounts that can sign in to the API."
      />
      <NewUserCard onCreate={create} />
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      <UserListCard
        search={search}
        onSearch={setSearch}
        users={users}
        meta={meta}
        loading={loading}
        onToggleStatus={toggleStatus}
        onDelete={remove}
        onPage={changePage}
      />
    </main>
  );
}
