/**
 * Addresses of the site and its number pages.
 */

export const SITE_ORIGIN = 'https://sequentyol.com';

/**
 * Search engines may index /n/1 to /n/1000. Those are the numbers people look
 * up, and few enough to crawl. Later pages still work but are marked noindex.
 */
export const LAST_INDEXED = 1000;

/** Larger numbers that the home page and the guides write about, so they are indexed too. */
const LARGER_INDEXED: readonly number[] = [1184, 1210, 2620, 2924, 6171, 8128, 12496, 14316];

export const passportHref = (n: number): string => `/n/${n}`;

export const isIndexed = (n: number): boolean => n <= LAST_INDEXED || LARGER_INDEXED.includes(n);

/** Every number whose page search engines may index. */
export const indexedNumbers = (): number[] => [
  ...Array.from({ length: LAST_INDEXED }, (_, i) => i + 1),
  ...LARGER_INDEXED,
];
