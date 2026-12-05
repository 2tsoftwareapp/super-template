"use client";

import { Ban, MoreHorizontal, Pencil, ShieldCheck, Trash2, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@lean/ui/primitives/alert-dialog";
import { Avatar, AvatarFallback } from "@lean/ui/primitives/avatar";
import { Button } from "@lean/ui/primitives/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@lean/ui/primitives/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@lean/ui/primitives/table";
import { StatusBadge } from "@/components/status-badge";

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
}

interface UsersTableProps {
  users: User[];
  onToggleStatus: (user: User) => void;
  onDelete: (user: User) => void;
}

interface Pending {
  user: User;
  action: "block" | "delete";
}

function initials(user: User): string {
  const source = user.displayName || user.email;
  return source
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ActionsMenu({
  user,
  onPending,
  onToggleStatus,
}: {
  user: User;
  onPending: (pending: Pending) => void;
  onToggleStatus: (user: User) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Actions for ${user.email}`}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/users/${user.id}`}>
            <Pencil />
            Edit
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {user.status === "ACTIVE" ? (
          <DropdownMenuItem onSelect={() => onPending({ user, action: "block" })}>
            <Ban />
            Block
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => onToggleStatus(user)}>
            <ShieldCheck />
            Activate
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => onPending({ user, action: "delete" })}
        >
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ConfirmDialog({
  pending,
  onClose,
  onConfirm,
}: {
  pending: Pending | null;
  onClose: () => void;
  onConfirm: (pending: Pending) => void;
}) {
  return (
    <AlertDialog open={pending !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {pending?.action === "block"
              ? `Block ${pending.user.email}?`
              : `Delete ${pending?.user.email}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {pending?.action === "block"
              ? "They are signed out at once and cannot sign in until reactivated."
              : "This permanently removes the account. This cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => pending && onConfirm(pending)}>
            {pending?.action === "block" ? "Block user" : "Delete user"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function UsersTable({ users, onToggleStatus, onDelete }: UsersTableProps) {
  const [pending, setPending] = useState<Pending | null>(null);

  if (users.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No users match.</p>;
  }

  const confirm = (action: Pending): void => {
    if (action.action === "block") onToggleStatus(action.user);
    else onDelete(action.user);
    setPending(null);
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead className="hidden md:table-cell">Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12 text-right" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="size-8">
                    <AvatarFallback>
                      {initials(user) || <UserRound className="size-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid min-w-0 max-w-40 leading-tight sm:max-w-52 md:max-w-none">
                    <span className="truncate font-medium">{user.displayName || "—"}</span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <StatusBadge status={user.role} />
              </TableCell>
              <TableCell>
                <StatusBadge status={user.status} />
              </TableCell>
              <TableCell className="text-right">
                <ActionsMenu user={user} onPending={setPending} onToggleStatus={onToggleStatus} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <ConfirmDialog pending={pending} onClose={() => setPending(null)} onConfirm={confirm} />
    </>
  );
}
