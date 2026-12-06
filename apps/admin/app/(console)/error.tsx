"use client";

import { useEffect } from "react";

import { RouteError } from "@lean/ui/components/feedback/route-error";

export default function ConsoleError({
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
    <RouteError
      title="Console error"
      message="This console page could not be rendered."
      digest={error.digest}
      onRetry={reset}
    />
  );
}
