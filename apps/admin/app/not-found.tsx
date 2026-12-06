import Link from "next/link";

import { AlertTriangle } from "lucide-react";

import { EmptyState } from "@lean/ui/components/feedback/empty-state";
import { Button } from "@lean/ui/primitives/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <EmptyState
        icon={AlertTriangle}
        title="Page not found"
        titleAs="h1"
        description="The page you requested does not exist or may have moved."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back to dashboard</Link>
          </Button>
        }
      />
    </main>
  );
}
