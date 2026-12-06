"use client";

import { useEffect } from "react";

import { RouteError } from "@lean/ui/components/feedback/route-error";

export default function RootError({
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
    <main className="flex flex-1 items-center justify-center p-6">
      <RouteError
        title="Page error"
        message="Something went wrong while rendering this page."
        digest={error.digest}
        onRetry={reset}
      />
    </main>
  );
}
