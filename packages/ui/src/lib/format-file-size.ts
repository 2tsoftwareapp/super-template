const UNITS = ["B", "KB", "MB", "GB"];

/**
 * Human-readable byte size using binary units, for display in file UI only.
 * Examples: `512` -> `512 B`, `1536` -> `1.5 KB`; do not use it for storage
 * accounting or comparisons.
 */
export function formatFileSize(bytes: number): string {
  let value = bytes;
  let unit = 0;

  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${unit === 0 ? value : value.toFixed(1)} ${UNITS[unit]}`;
}
