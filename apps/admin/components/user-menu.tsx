"use client";

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { logout } from "@lean/next-bff/auth-actions";
import { useCurrentUser } from "@lean/next-bff/use-current-user";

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
import { toast } from "@lean/ui/lib/toast";

function userInitials(name: string, email: string): string {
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
  const { user: me, error, reload } = useCurrentUser();

  async function signOut(): Promise<void> {
    const failure = await logout();
    if (failure) {
      toast.error(failure);
      return;
    }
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
                  {userInitials(me.displayName, me.email) || <UserRound className="size-4" />}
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
