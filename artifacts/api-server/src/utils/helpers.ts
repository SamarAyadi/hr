/** Shared API utility helpers */

/** Extract pagination params from query string with safe defaults */
export function getPagination(query: Record<string, unknown>, defaultPerPage = 20): {
  page: number;
  perPage: number;
  offset: number;
} {
  const page = Math.max(1, parseInt(String(query.page ?? "1"), 10) || 1);
  const perPage = Math.min(100, parseInt(String(query.per_page ?? String(defaultPerPage)), 10) || defaultPerPage);
  return { page, perPage, offset: (page - 1) * perPage };
}

/** Strip undefined / null fields from an object before passing to Supabase */
export function compactObject<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null)
  ) as Partial<T>;
}

/** ISO timestamp for "now" */
export function now(): string {
  return new Date().toISOString();
}

/** Return true if `val` is a non-empty string */
export function isNonEmpty(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}
