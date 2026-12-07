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
    <Link
      href={href}
      className="block rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <Card className="gap-5 transition-colors hover:border-primary/40 hover:bg-accent/30">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
            <Icon className="size-[18px]" />
          </span>
        </CardHeader>
        <CardContent>
          {value === null ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <div className={`text-3xl font-semibold tracking-tight tabular-nums ${TONES[tone]}`}>
              {value}
            </div>
          )}
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
