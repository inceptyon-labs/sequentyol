/**
 * Strict parsing for user-entered numbers
 */

import { MAX_RANGE_SPAN } from '../../state/types';

export type ParseResult =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly error: string };

const INTEGER_PATTERN = /^[+-]?\d+$/;
const MAX_LABEL = Number.MAX_SAFE_INTEGER.toLocaleString();

export function parsePositiveInteger(raw: string): ParseResult {
  const text = raw.trim();
  if (text === '') return { ok: false, error: 'Enter a number' };
  if (!INTEGER_PATTERN.test(text)) {
    return { ok: false, error: 'Whole numbers only (no decimals or exponents)' };
  }
  const value = Number(text);
  if (!Number.isSafeInteger(value)) return { ok: false, error: `Too large; the maximum is ${MAX_LABEL}` };
  if (value < 1) return { ok: false, error: 'Must be 1 or greater' };
  return { ok: true, value };
}

export type RangeResult =
  | { readonly ok: true; readonly start: number; readonly end: number }
  | { readonly ok: false; readonly field: 'start' | 'end' | 'span'; readonly error: string };

export function parseRange(startRaw: string, endRaw: string): RangeResult {
  const start = parsePositiveInteger(startRaw);
  if (!start.ok) return { ok: false, field: 'start', error: start.error };
  const end = parsePositiveInteger(endRaw);
  if (!end.ok) return { ok: false, field: 'end', error: end.error };

  const span = Math.abs(end.value - start.value) + 1;
  if (span > MAX_RANGE_SPAN) {
    return {
      ok: false,
      field: 'span',
      error: `This range covers ${span.toLocaleString()} numbers; the cap is ${MAX_RANGE_SPAN.toLocaleString()}`,
    };
  }
  return { ok: true, start: start.value, end: end.value };
}
