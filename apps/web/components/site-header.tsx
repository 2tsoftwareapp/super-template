import Link from "next/link";
import { cookies } from "next/headers";

import { Button } from "@lean/ui/primitives/button";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@lean/next-bff";
import { ThemeToggle } from "@lean/ui/components/layout/theme-toggle";

export async function SiteHeader() {
  const store = await cookies();
  const signedIn = store.has(ACCESS_COOKIE) || store.has(REFRESH_COOKIE);

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="shrink-0 font-semibold">
          Super Template
        </Link>
        <nav className="flex items-center gap-2 overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ThemeToggle />
          {signedIn ? (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href="/files">Files</Link>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <Link href="/notifications">Notifications</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/account">Account</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Sign up</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
