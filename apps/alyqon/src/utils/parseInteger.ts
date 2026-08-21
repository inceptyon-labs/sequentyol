/**
 * Strict positive-integer parsing for form inputs: digits only, safe range.
 */

export interface ParseResult {
  value: number | null;
  error: string | null;
}

const DIGITS_ONLY = /^\d+$/;

export function parseSafeInteger(
  raw: string,
  label: string,
  options?: { min?: number; max?: number }
): ParseResult {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, error: null };

  if (!DIGITS_ONLY.test(trimmed)) {
    return { value: null, error: `${label} must be a whole number (digits only).` };
  }

  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    return { value: null, error: `${label} is too large to represent exactly.` };
  }
  if (options?.min !== undefined && value < options.min) {
    return { value: null, error: `${label} must be at least ${options.min.toLocaleString()}.` };
  }
  if (options?.max !== undefined && value > options.max) {
    return { value: null, error: `${label} must be at most ${options.max.toLocaleString()}.` };
  }
  return { value, error: null };
}
