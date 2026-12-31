/**
 * Link constants without other imports, so the build config can load them too.
 */

export const SITE_ORIGIN = 'https://sequentyol.com';

/**
 * Search engines may index /n/1 to /n/1000. Those are the numbers people look
 * up, and few enough to crawl. Later pages still work but are marked noindex.
 */
export const LAST_INDEXED = 1000;

export const passportHref = (n: number): string => `/n/${n}`;

export const isIndexed = (n: number): boolean => n <= LAST_INDEXED;
