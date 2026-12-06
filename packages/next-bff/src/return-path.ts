/** Only same-origin absolute paths may be used as post-login destinations. */
export function resolveReturnPath(value: string | null, fallback: string): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
