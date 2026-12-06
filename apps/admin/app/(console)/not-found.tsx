import Link from "next/link";

import { AlertTriangle } from "lucide-react";

import { EmptyState } from "@lean/ui/components/feedback/empty-state";
import { Button } from "@lean/ui/primitives/button";

export default function ConsoleNotFound() {
  return (
    <div className="flex h-full items-center justify-center">
      <EmptyState
        icon={AlertTriangle}
        title="Page not found"
        titleAs="h1"
        description="The console page you requested does not exist or may have moved."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back to dashboard</Link>
          </Button>
        }
      />
    </div>
  );
}
