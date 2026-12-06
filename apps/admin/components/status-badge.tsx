import { cn } from "@lean/ui/lib/cn";
import { Badge } from "@lean/ui/primitives/badge";

const CLASSES: Record<string, string> = {
  ADMIN:
    "border-transparent bg-violet-500/15 text-violet-700 dark:bg-violet-500/20 dark:text-violet-400",
  USER: "border-transparent bg-muted text-muted-foreground",
  ACTIVE:
    "border-transparent bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
  DONE: "border-transparent bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
  BLOCKED: "border-transparent bg-red-500/15 text-red-700 dark:bg-red-500/20 dark:text-red-400",
  FAILED: "border-transparent bg-red-500/15 text-red-700 dark:bg-red-500/20 dark:text-red-400",
  PENDING:
    "border-transparent bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
  PROCESSING:
    "border-transparent bg-blue-500/15 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", CLASSES[status])}>
      {status}
    </Badge>
  );
}
