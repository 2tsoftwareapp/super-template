"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import type { UserContract } from "@lean/next-bff/contracts";

import { ErrorRetry } from "@lean/ui/components/feedback/error-retry";
import { PageHeader } from "@lean/ui/components/layout/page-header";
import { WorkspacePageHeader, WorkspacePagination } from "@/components/workspace-layout";
import { Button } from "@lean/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@lean/ui/primitives/dialog";
import { Input } from "@lean/ui/primitives/input";
import { Label } from "@lean/ui/primitives/label";
import { NativeSelect } from "@lean/ui/primitives/native-select";
import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";
import { toast } from "@lean/ui/lib/toast";
import { createUser, deleteUser, setUserStatus, type CreateUserInput } from "./user-actions";
import { useUserList } from "./use-user-list";
import { UserCreateForm } from "./user-create-form";
import { UsersTable } from "./users-table";

const USER_STATUS_FILTERS = ["", "ACTIVE", "BLOCKED"] as const;

interface ToolbarProps {
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onCreateUser: (user: CreateUserInput) => Promise<string | null>;
}

function UsersToolbar({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onCreateUser,
}: ToolbarProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        type="search"
        aria-label="Search users"
        placeholder="Search by email or name"
        className="basis-full sm:max-w-xs sm:basis-auto"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <div className="flex items-center gap-2">
        <Label htmlFor="user-status" className="text-muted-foreground">
          Status
        </Label>
        <NativeSelect
          id="user-status"
          className="w-32"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          {USER_STATUS_FILTERS.map((option) => (
            <option key={option} value={option}>
              {option || "All"}
            </option>
          ))}
        </NativeSelect>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="ml-auto">
            <Plus />
            New user
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New user</DialogTitle>
            <DialogDescription>Create an account that can sign in immediately.</DialogDescription>
          </DialogHeader>
          <UserCreateForm
            onSubmit={async (user) => {
              const failure = await onCreateUser(user);
              if (!failure) setOpen(false);
              return failure;
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface ListCardProps {
  users: UserContract[];
  meta: { page: number; total: number; totalPages: number };
  loading: boolean;
  onToggleStatus: (user: UserContract) => void;
  onDelete: (user: UserContract) => void;
  onPageChange: (page: number) => void;
}

function UserListCard(props: ListCardProps) {
  const { users, meta, loading, onToggleStatus, onDelete, onPageChange } = props;
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-4">
        {loading && users.length === 0 ? (
          <SkeletonRows rows={5} columns={4} />
        ) : (
          <UsersTable users={users} onToggleStatus={onToggleStatus} onDelete={onDelete} />
        )}
        <WorkspacePagination meta={meta} loading={loading} onPageChange={onPageChange} />
      </div>
    </div>
  );
}

export function UsersScreen() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const { users, meta, loading, error, reload, setPage } = useUserList(search, status);

  async function submitCreate(user: CreateUserInput): Promise<string | null> {
    const failure = await createUser(user);
    if (failure) return failure;
    toast.success(`Created ${user.email}`);
    await reload();
    return null;
  }

  async function runUserAction(
    action: () => Promise<string | null>,
    success: string,
  ): Promise<void> {
    const failure = await action();
    if (failure) {
      toast.error(failure);
      return;
    }
    toast.success(success);
    await reload();
  }

  const toggleStatus = (user: UserContract): void => {
    const next = user.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
    const message = next === "BLOCKED" ? `Blocked ${user.email}` : `Activated ${user.email}`;
    void runUserAction(() => setUserStatus(user.id, next), message);
  };

  const remove = (user: UserContract): void => {
    void runUserAction(() => deleteUser(user.id), `Deleted ${user.email}`);
  };

  return (
    <div className="space-y-4">
      <WorkspacePageHeader>
        <PageHeader
          title={`Users (${meta.total})`}
          description="Manage your people, roles and access to the workspace."
        />
        <UsersToolbar
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onCreateUser={submitCreate}
        />
      </WorkspacePageHeader>
      {error ? <ErrorRetry message={error} onRetry={() => void reload()} /> : null}
      <UserListCard
        users={users}
        meta={meta}
        loading={loading}
        onToggleStatus={toggleStatus}
        onDelete={remove}
        onPageChange={setPage}
      />
    </div>
  );
}
