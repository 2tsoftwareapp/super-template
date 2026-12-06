interface SkeletonRowsProps {
  rows?: number;
  columns?: number;
}

/** Placeholder shimmer for tables while the first page loads. */
export function SkeletonRows({ rows = 5, columns = 4 }: SkeletonRowsProps) {
  return (
    <div role="status" className="space-y-3 py-2" aria-busy="true">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex gap-4">
          {Array.from({ length: columns }, (_, col) => (
            <div
              key={col}
              className="h-4 flex-1 animate-pulse rounded bg-muted"
              style={{ animationDelay: `${row * 60}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
