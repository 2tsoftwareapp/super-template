"use client";

import "./globals.css";

import { useEffect } from "react";

import { GlobalErrorPanel } from "@lean/ui/components/feedback/global-error-panel";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <main className="flex flex-1 items-center justify-center p-6">
          <GlobalErrorPanel digest={error.digest} onRetry={reset} />
        </main>
      </body>
    </html>
  );
}
