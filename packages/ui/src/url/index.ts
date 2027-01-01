/**
 * Query-string helpers for shareable links.
 */

/** Reads a whole number from the query string, or null when absent or malformed. */
export function readIntegerParam(name: string, max = Number.MAX_SAFE_INTEGER): number | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get(name);
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return value >= 1 && value <= max ? value : null;
}

/** Replaces the whole query string without adding a history entry. */
export function replaceQuery(params: Readonly<Record<string, string | number | null | undefined>>): void {
  const query = Object.entries(params)
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    // Commas separate lists of numbers; leave them readable.
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value)).replace(/%2C/g, ',')}`)
    .join('&');
  const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  window.history.replaceState(window.history.state, '', next);
}
