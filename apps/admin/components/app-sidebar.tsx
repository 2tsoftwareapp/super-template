"use client";

import {
  Bell,
  FolderOpen,
  LayoutDashboard,
  ListChecks,
  Palette,
  Layers2,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@lean/ui/primitives/sidebar";
import { UserMenu } from "@/components/user-menu";

const GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/users", label: "Users", icon: Users },
      { href: "/files", label: "Files", icon: FolderOpen },
      { href: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    label: "Manage",
    items: [
      { href: "/jobs", label: "Jobs", icon: ListChecks },
      { href: "/account", label: "Account", icon: UserRound },
      { href: "/showcase", label: "Component library", icon: Palette },
    ],
  },
];

function WorkspaceNavigation() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  return (
    <>
      {GROUPS.map((group) => (
        <SidebarGroup key={group.label} className="px-3 py-3">
          <SidebarGroupLabel className="mb-2 px-3 text-xs">{group.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)}
                    tooltip={item.label}
                    className="h-11 rounded-lg px-3"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpenMobile(false)}
                      aria-current={
                        (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))
                          ? "page"
                          : undefined
                      }
                    >
                      <item.icon className="size-[18px]" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar collapsible="icon" className="h-dvh">
      <SidebarHeader className="h-[var(--workspace-header-height,4rem)] shrink-0 justify-center border-b px-3 py-0 group-data-[collapsible=icon]:px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" onClick={() => setOpenMobile(false)}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Layers2 className="size-5" />
                </span>
                <div className="grid gap-0.5 group-data-[collapsible=icon]:hidden">
                  <span className="text-sm font-semibold tracking-tight">Super Template</span>
                  <span className="text-xs text-muted-foreground">Admin workspace</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <WorkspaceNavigation />
      </SidebarContent>
      <SidebarFooter className="min-h-[var(--workspace-footer-height,4rem)] shrink-0 justify-center border-t px-2 py-0">
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
