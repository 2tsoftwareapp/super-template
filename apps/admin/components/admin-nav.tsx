"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Button, cn, ThemeToggle } from "@lean/ui";

const LINKS = [
  { href: "/users", label: "Users" },
  { href: "/jobs", label: "Jobs" },
  { href: "/files", label: "Files" },
  { href: "/notifications", label: "Notifications" },
  { href: "/account", label: "Account" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") {
    return null;
  }

  async function signOut(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="shrink-0 font-semibold">
          Lean Admin
        </Link>
        <nav className="flex flex-1 gap-1 overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LINKS.map((link) => (
            <Button
              key={link.href}
              asChild
              variant="ghost"
              size="sm"
              className={cn("shrink-0", pathname.startsWith(link.href) && "bg-accent")}
            >
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>
        <ThemeToggle />
        <Button variant="outline" size="sm" className="shrink-0" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    </header>
  );
}
