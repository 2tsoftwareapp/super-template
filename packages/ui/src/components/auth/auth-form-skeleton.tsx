/** Credential-card-shaped route fallback for auth navigation. */
export function AuthFormSkeleton() {
  return (
    <div role="status" className="h-64 w-full max-w-sm animate-pulse rounded-xl border bg-card">
      <span className="sr-only">Loading authentication form…</span>
    </div>
  );
}
