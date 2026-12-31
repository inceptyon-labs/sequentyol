const PLAIN = new Intl.NumberFormat('en-US');
const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

export const formatNumber = (n: number | bigint): string => PLAIN.format(n);
export const formatCompact = (n: number): string => COMPACT.format(n);
export const plural = (count: number, word: string): string =>
  `${formatNumber(count)} ${word}${count === 1 ? '' : 's'}`;

type Factors = readonly (readonly [number, number])[];

/** [[2, 2], [5, 1]] becomes "2² × 5". */
export function formatFactors(factors: Factors): string {
  return factors
    .map(([prime, exponent]) =>
      exponent === 1
        ? formatNumber(prime)
        : formatNumber(prime) + [...String(exponent)].map((digit) => SUPERSCRIPTS[Number(digit)]).join('')
    )
    .join(' × ');
}

/** Every divisor in ascending order, the number itself included. */
export function listDivisors(factors: Factors): number[] {
  let divisors = [1];
  for (const [prime, exponent] of factors) {
    divisors = divisors.flatMap((d) => Array.from({ length: exponent + 1 }, (_, k) => d * prime ** k));
  }
  return divisors.sort((a, b) => a - b);
}

/** Reads what a person typed: digits, optionally grouped with commas or spaces. */
export function parseWholeNumber(text: string, min: number, max: number): number | null {
  const digits = text.trim().replace(/[,\s]/g, '');
  if (!/^\d{1,15}$/.test(digits)) return null;
  const value = Number(digits);
  return value >= min && value <= max ? value : null;
}
