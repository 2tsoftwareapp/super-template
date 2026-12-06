import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";

export default function ConsoleLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-56 animate-pulse rounded bg-muted" />
      <SkeletonRows rows={6} columns={4} />
    </div>
  );
}
