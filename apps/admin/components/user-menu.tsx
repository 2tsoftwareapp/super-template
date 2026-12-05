"use client";

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { meResponseSchema } from "@lean/next-bff/contracts";
import { useApiResource } from "@lean/next-bff/resource";

import { Avatar, AvatarFallback } from "@lean/ui/primitives/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@lean/ui/primitives/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@lean/ui/primitives/sidebar";
import { Skeleton } from "@lean/ui/primitives/skeleton";

interface Me {
  email: string;
  displayName: string;
}

function initials(name: string, email: string): string {
  const source = name || email;
  return source
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function MenuLoading() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Skeleton className="h-12 w-full" />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function MenuError({ onRetry }: { onRetry: () => void }) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton onClick={onRetry}>Retry account loading</SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function UserMenu() {
  const router = useRouter();
  const { data, error, reload } = useApiResource(
    "/api/auth/me",
    meResponseSchema,
    "Account unavailable",
  );
  const me: Me | null = data?.data ?? null;

  async function signOut(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (error) return <MenuError onRetry={() => void reload()} />;
  if (!me) return <MenuLoading />;

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" aria-label="Account menu">
              <Avatar className="size-8">
                <AvatarFallback>
                  {initials(me.displayName, me.email) || <UserRound className="size-4" />}
                </AvatarFallback>
              </Avatar>
              <span className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{me.displayName || "Admin"}</span>
                <span className="truncate text-xs text-muted-foreground">{me.email}</span>
              </span>
              <ChevronsUpDown className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuLabel className="truncate">{me.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/account")}>
              <UserRound />
              Account settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => void signOut()}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
