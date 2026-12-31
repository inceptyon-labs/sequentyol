/**
 * Addresses of the number pages, shared by the browser and the Pages worker.
 */

import { MAX_PASSPORT } from '@sequentyol/math';
import { passportHref } from './siteLinks';

export * from './siteLinks';

export type PassportPath =
  | { readonly kind: 'number'; readonly n: number }
  | { readonly kind: 'redirect'; readonly to: string }
  | { readonly kind: 'invalid' };

/** Parses a path under /n/. "/n/007" and "/n/7/" redirect to "/n/7". */
export function parsePassportPath(pathname: string): PassportPath {
  const digits = /^\/n\/(\d{1,40})\/?$/.exec(pathname)?.[1];
  const n = Number(digits);
  if (digits === undefined || n < 1 || n > MAX_PASSPORT) return { kind: 'invalid' };
  const to = passportHref(n);
  return to === pathname ? { kind: 'number', n } : { kind: 'redirect', to };
}
