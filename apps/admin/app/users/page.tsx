"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { ErrorRetry } from "@lean/ui/error-retry";
import { PageHeader } from "@lean/ui/page-header";
import { Pager } from "@lean/ui/pager";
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
import { SkeletonRows } from "@lean/ui/skeleton-rows";
import { UserCreateForm, type NewUser } from "@/components/users/user-create-form";
import { useUserActions } from "@/components/users/use-user-actions";
import { useUserList } from "@/components/users/use-user-list";
import { UsersTable, type User } from "@/components/users/users-table";

const STATUSES = ["", "ACTIVE", "BLOCKED"] as const;

interface ToolbarProps {
  search: string;
  status: string;
  onSearch: (value: string) => void;
  onStatus: (value: string) => void;
  onCreate: (user: NewUser) => Promise<boolean>;
}

function UsersToolbar({ search, status, onSearch, onStatus, onCreate }: ToolbarProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Input
        type="search"
        aria-label="Search users"
        placeholder="Search by email or name"
        className="sm:max-w-xs"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <div className="flex items-center gap-2">
        <Label htmlFor="user-status" className="text-muted-foreground">
          Status
        </Label>
        <NativeSelect
          id="user-status"
          className="w-32"
          value={status}
          onChange={(event) => onStatus(event.target.value)}
        >
          {STATUSES.map((option) => (
            <option key={option} value={option}>
              {option || "All"}
            </option>
          ))}
        </NativeSelect>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="sm:ml-auto">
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
            onCreate={async (user) => {
              const created = await onCreate(user);
              if (created) setOpen(false);
              return created;
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface ListCardProps {
  users: User[];
  meta: { page: number; total: number; totalPages: number };
  loading: boolean;
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
  onPage: (page: number) => void;
}

function UserListCard({ users, meta, loading, onToggleStatus, onDelete, onPage }: ListCardProps) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="p-4">
        {loading && users.length === 0 ? (
          <SkeletonRows rows={5} columns={4} />
        ) : (
          <UsersTable users={users} onToggleStatus={onToggleStatus} onDelete={onDelete} />
        )}
        <div className="pt-4">
          <Pager page={meta.page} totalPages={meta.totalPages} onChange={onPage} />
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { users, meta, loading, load, changePage } = useUserList(search, status, setError);
  const { create, toggleStatus, remove } = useUserActions(load, setError);

  return (
    <main className="space-y-4">
      <PageHeader
        title={`Users (${meta.total})`}
        description="Accounts that can sign in to the API."
      />
      <UsersToolbar
        search={search}
        status={status}
        onSearch={setSearch}
        onStatus={setStatus}
        onCreate={create}
      />
      {error ? <ErrorRetry message={error} onRetry={() => void load()} /> : null}
      <UserListCard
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
