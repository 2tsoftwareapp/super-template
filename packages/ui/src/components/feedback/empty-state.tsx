import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  titleAs?: "p" | "h1" | "h2";
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  titleAs = "p",
}: EmptyStateProps) {
  const TitleTag = titleAs;

  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <div className="rounded-lg border bg-muted/50 p-3">
        <Icon className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <TitleTag className="text-sm font-medium">{title}</TitleTag>
      {description ? <p className="max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action}
    </div>
  );
}
