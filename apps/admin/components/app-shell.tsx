"use client";

import { SidebarProvider } from "@lean/ui/primitives/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { WorkspaceLayout } from "@/components/workspace-layout";

/** Sidebar chrome for authenticated console routes; auth routes stay outside this layout. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="h-dvh min-h-0 overflow-hidden [--workspace-footer-height:4rem] [--workspace-header-height:4rem]">
      <AppSidebar />
      <WorkspaceLayout>{children}</WorkspaceLayout>
    </SidebarProvider>
  );
}
