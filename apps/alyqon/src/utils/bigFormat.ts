/**
 * Text for numbers of any size.
 */

import type { Factor } from '@sequentyol/math';

/** Longest start the climb accepts; longer ones could never be factored here anyway. */
export const MAX_START_DIGITS = 100;
const FULL_DIGITS = 15;
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

export function superscript(n: number): string {
  return String(n).replace(/\d/g, (digit) => SUPERSCRIPTS[Number(digit)] ?? digit);
}

export function formatFactors(factors: readonly Factor[]): string {
  return factors
    .map(([prime, exponent]) => `${prime.toLocaleString()}${exponent > 1 ? superscript(exponent) : ''}`)
    .join(' · ');
}

/** The number itself when short, otherwise its length. */
export function describeNumber(value: bigint): string {
  const { length } = value.toString();
  if (length <= FULL_DIGITS) return value.toLocaleString();
  return `${/^(8|11$|18$)/.test(String(length)) ? 'an' : 'a'} ${length}-digit number`;
}

/** Parses digits into a start value; null for anything the climb does not accept. */
export function parseStart(raw: string): bigint | null {
  if (!/^\d+$/.test(raw) || raw.length > MAX_START_DIGITS) return null;
  const value = BigInt(raw);
  return value >= 1n ? value : null;
}

export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} seconds`;
  const minutes = Math.round(seconds / 60);
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}
