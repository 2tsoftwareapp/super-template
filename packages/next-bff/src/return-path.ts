const LOCAL_ORIGIN = "https://return-path.local";

/**
 * Resolves a post-login destination, rejecting absolute URLs and backslash
 * forms that browsers normalize to external hosts.
 */
export function resolveReturnPath(value: string | null, fallback: string): string {
  if (!value) return fallback;

  try {
    const url = new URL(value, LOCAL_ORIGIN);
    if (url.origin !== LOCAL_ORIGIN) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
