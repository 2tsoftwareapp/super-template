"use client";

import { Button } from "../../ui/button";

interface ErrorRetryProps {
  message: string;
  onRetry?: () => void;
}

/** Load-failure block: says what happened and offers a way forward, unlike a bare red line. */
export function ErrorRetry({ message, onRetry }: ErrorRetryProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3"
    >
      <p className="text-sm text-destructive">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}
