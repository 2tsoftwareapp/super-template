"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { SidebarInset } from "@lean/ui/primitives/sidebar";
import { Pager } from "@lean/ui/components/layout/pager";
import { SiteHeader } from "@/components/site-header";

type WorkspaceContextValue = {
  header: HTMLDivElement | null;
  footer: HTMLDivElement | null;
  content: RefObject<HTMLDivElement | null>;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceLayout({ children }: { children: ReactNode }) {
  const [header, setHeader] = useState<HTMLDivElement | null>(null);
  const [footer, setFooter] = useState<HTMLDivElement | null>(null);
  const content = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const layout = useMemo(() => ({ header, footer, content }), [header, footer]);

  useEffect(() => {
    content.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <WorkspaceContext.Provider value={layout}>
      <div className="admin-workspace flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-background">
        <SiteHeader />
        <SidebarInset className="min-h-0 overflow-hidden" aria-label="Workspace content">
          <div
            ref={setHeader}
            data-slot="workspace-page-header-host"
            className="shrink-0 border-b bg-background empty:hidden"
          />
          <div
            ref={content}
            data-slot="workspace-content"
            role="region"
            aria-label="Page content"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:outline-ring"
          >
            <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</div>
          </div>
        </SidebarInset>
        <footer
          className="flex min-h-(--workspace-footer-height) shrink-0 items-center border-t bg-card"
          aria-label="Workspace footer"
        >
          <div className="mx-auto flex w-full max-w-[1600px] flex-col justify-center px-4 py-2 sm:px-6 lg:px-8">
            <div ref={setFooter} data-slot="workspace-pagination-host" className="empty:hidden" />
            <p data-slot="workspace-footer-summary" className="text-xs text-muted-foreground">
              Super Template Admin
            </p>
          </div>
        </footer>
      </div>
    </WorkspaceContext.Provider>
  );
}

export function WorkspacePageHeader({ children }: { children: ReactNode }) {
  const layout = useContext(WorkspaceContext);
  if (!layout) throw new Error("WorkspacePageHeader requires WorkspaceLayout");
  if (!layout.header) return null;
  return createPortal(
    <div
      data-slot="workspace-page-header"
      className="mx-auto w-full max-w-[1600px] space-y-4 px-4 py-4 [&_h1]:break-words sm:px-6 lg:px-8"
    >
      {children}
    </div>,
    layout.header,
  );
}

export function WorkspacePagination({
  meta,
  onPageChange,
  loading = false,
}: {
  meta: { page: number; total: number; totalPages: number };
  onPageChange: (page: number) => void;
  loading?: boolean;
}) {
  const layout = useContext(WorkspaceContext);
  if (!layout) throw new Error("WorkspacePagination requires WorkspaceLayout");
  if (!layout.footer) return null;

  function changePage(page: number) {
    onPageChange(page);
    layout?.content.current?.scrollTo({ top: 0 });
  }

  return createPortal(
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
    >
      <span role="status" className="text-sm text-muted-foreground">
        {loading ? "Loading records…" : `${meta.total.toLocaleString()} results`}
      </span>
      <fieldset
        disabled={loading}
        aria-label="Page controls"
        className="min-w-0"
        aria-busy={loading}
      >
        {meta.totalPages > 1 ? (
          <Pager page={meta.page} totalPages={meta.totalPages} onPageChange={changePage} />
        ) : (
          <span className="text-sm text-muted-foreground">
            Page {meta.page} of {Math.max(1, meta.totalPages)}
          </span>
        )}
      </fieldset>
    </nav>,
    layout.footer,
  );
}
