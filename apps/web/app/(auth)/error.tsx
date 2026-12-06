"use client";

import { useEffect } from "react";

import { RouteError } from "@lean/ui/components/feedback/route-error";

export default function AuthError({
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
      title="Authentication error"
      message="The authentication page could not be rendered."
      digest={error.digest}
      onRetry={reset}
    />
  );
}
