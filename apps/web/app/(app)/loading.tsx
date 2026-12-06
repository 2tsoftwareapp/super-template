import { SkeletonRows } from "@lean/ui/components/feedback/skeleton-rows";

export default function UserSurfaceLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <SkeletonRows rows={5} columns={2} />
    </div>
  );
}
