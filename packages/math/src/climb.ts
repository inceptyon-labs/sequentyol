/**
 * Aliquot sequences without a size limit, one factored term at a time.
 */

import { factorBig, type Factor } from './bigFactor';

export interface ClimbStep {
  readonly value: bigint;
  readonly factors: readonly Factor[];
  /** s(value): the next term */
  readonly next: bigint;
}

/** Factors `value` and finds the next term; null when factoring exceeds `budgetMs`. */
export function climbStep(value: bigint, budgetMs?: number): ClimbStep | null {
  if (value <= 1n) return { value, factors: [], next: 0n };
  const factors = factorBig(value, budgetMs);
  if (!factors) return null;
  let sigma = 1n;
  for (const [prime, exponent] of factors) {
    sigma *= (prime ** BigInt(exponent + 1) - 1n) / (prime - 1n);
  }
  return { value, factors, next: sigma - value };
}

export interface Driver {
  /** Factor pattern, such as "2·3" or "2²·7" */
  readonly label: string;
  readonly effect: 'rise' | 'fall';
}

/** Factor patterns that tend to persist from term to term, by the power of 2 they need. */
const RISING: Readonly<Record<number, readonly (readonly [label: string, odd: readonly bigint[]])[]>> = {
  1: [['2·3', [3n]]],
  2: [['2²·7', [7n]]],
  3: [
    ['2³·3·5', [3n, 5n]],
    ['2³·3', [3n]],
  ],
  4: [['2⁴·31', [31n]]],
  5: [['2⁵·3·7', [3n, 7n]]],
  6: [['2⁶·127', [127n]]],
  9: [['2⁹·3·11·31', [3n, 11n, 31n]]],
};

/**
 * The driver steering a term, if any. A driver keeps reappearing in later
 * terms, so the sequence climbs until it is lost; a lone 2 pulls it down.
 */
export function findDriver(factors: readonly Factor[]): Driver | null {
  const twos = factors.find(([p]) => p === 2n)?.[1] ?? 0;
  if (twos === 0) return null;
  const primes = new Set(factors.map(([p]) => p));
  for (const [label, odd] of RISING[twos] ?? []) {
    if (odd.every((p) => primes.has(p))) return { label, effect: 'rise' };
  }
  return twos === 1 ? { label: '2', effect: 'fall' } : null;
}
