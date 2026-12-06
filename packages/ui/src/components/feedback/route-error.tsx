import { ErrorRetry } from "./error-retry";

interface RouteErrorProps {
  title: string;
  message: string;
  digest?: string;
  onRetry: () => void;
}

/** User-facing render-error block; boundaries own reporting, this owns presentation. */
export function RouteError({ title, message, digest, onRetry }: RouteErrorProps) {
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">{title}</h1>
      <ErrorRetry message={message} onRetry={onRetry} />
      {digest ? <p className="text-xs text-muted-foreground">Reference: {digest}</p> : null}
    </div>
  );
}
