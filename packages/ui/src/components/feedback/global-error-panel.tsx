import { Button } from "../../ui/button";

interface GlobalErrorPanelProps {
  digest?: string;
  onRetry: () => void;
}

/** Minimal catastrophic-error panel used inside each app's own html/body shell. */
export function GlobalErrorPanel({ digest, onRetry }: GlobalErrorPanelProps) {
  return (
    <div role="alert" className="max-w-md space-y-4 rounded-lg border p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">
          The application shell could not be rendered.
        </p>
        {digest ? <p className="text-xs text-muted-foreground">Reference: {digest}</p> : null}
      </div>
      <Button type="button" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
