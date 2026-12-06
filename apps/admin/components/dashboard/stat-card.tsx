import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@lean/ui/primitives/card";
import { Skeleton } from "@lean/ui/primitives/skeleton";

interface StatCardProps {
  href: string;
  icon: LucideIcon;
  title: string;
  value: number | null;
  hint: string;
  tone?: "default" | "warning" | "danger";
}

const TONES = {
  default: "text-foreground",
  warning: "text-amber-600 dark:text-amber-400",
  danger: "text-red-600 dark:text-red-400",
} as const;

export function StatCard({
  href,
  icon: Icon,
  title,
  value,
  hint,
  tone = "default",
}: StatCardProps) {
  return (
    <Link href={href} className="block">
      <Card className="transition-colors hover:border-foreground/20 hover:bg-accent/50">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <Icon className="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {value === null ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <div className={`text-2xl font-semibold tabular-nums ${TONES[tone]}`}>{value}</div>
          )}
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
