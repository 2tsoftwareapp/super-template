"use client";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function relativeTime(iso: string, now = Date.now()): string {
  const then = new Date(iso).getTime();
  const diff = now - then;

  if (diff < MINUTE) return "just now";
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}d ago`;

  return new Date(iso).toLocaleDateString();
}

interface TimeProps {
  iso: string;
  className?: string;
}

/** Relative time for scanning ("5m ago"); the absolute stamp stays one hover away. */
export function Time({ iso, className }: TimeProps) {
  const absolute = new Date(iso).toLocaleString();

  return (
    <time dateTime={iso} title={absolute} className={className}>
      {relativeTime(iso)}
    </time>
  );
}
