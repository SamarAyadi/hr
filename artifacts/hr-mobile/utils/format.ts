/**
 * Number / text formatting helpers.
 * Pure functions — no side effects, no imports.
 */

/** Format a large number as compact string: 1200 → "1K", 24000 → "24K" */
export function fmtCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

/** Derive 1-2 letter initials from a full name: "Amel Yahyaoui" → "AY" */
export function toInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

/** Format seconds as MM:SS: 90 → "1:30" */
export function fmtDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Format an ISO date string as a short relative label: "2m", "1h", "16 Dec" */
export function fmtRelativeTime(isoOrLabel: string): string {
  // If it's already a pre-formatted label (e.g. "2m", "16 Dec"), return as-is
  if (!/^\d{4}-/.test(isoOrLabel)) return isoOrLabel;

  const diff = Date.now() - new Date(isoOrLabel).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const date = new Date(isoOrLabel);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Capitalise the first letter of a string */
export function capitalise(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Truncate a string to maxLen with an ellipsis if needed */
export function truncate(str: string, maxLen: number): string {
  return str.length > maxLen ? `${str.slice(0, maxLen)}…` : str;
}
