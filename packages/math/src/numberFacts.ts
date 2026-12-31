/**
 * Everything the "number passport" says about one number. Cheap enough to run
 * at the edge: no aliquot sequence, only its first step.
 */

import { aliquotSum, classify, primeFactorization, type Classification } from './aliquot';
import { computeCollatzSequence } from './collatz';
import { getRecordInfo } from './collatzRecords';

export const MAX_PASSPORT = 1_000_000_000;

export interface NumberFacts {
  readonly n: number;
  /** Prime factors as [prime, exponent] pairs */
  readonly factors: readonly (readonly [number, number])[];
  readonly isPrime: boolean;
  readonly divisorCount: number;
  readonly aliquotSum: number;
  readonly classification: Classification | null;
  /** The amicable partner, when there is one */
  readonly friend: number | null;
  readonly collatzSteps: number;
  readonly collatzPeak: number;
  readonly isStepsRecord: boolean;
  readonly isPeakRecord: boolean;
  /** Families it belongs to, such as "Square" or "Fibonacci" */
  readonly families: readonly string[];
  readonly binary: string;
}

const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

function families(n: number): string[] {
  const found: string[] = [];
  if (isSquare(n)) found.push('Square');
  if (Number.isInteger(Math.round(Math.cbrt(n))) && Math.round(Math.cbrt(n)) ** 3 === n) found.push('Cube');
  if (isSquare(8 * n + 1)) found.push('Triangular');
  if (isSquare(5 * n * n + 4) || isSquare(5 * n * n - 4)) {
    // 5n² passes the exact range for large n, so confirm against the sequence itself.
    let [a, b] = [1, 2];
    while (a < n) [a, b] = [b, a + b];
    if (a === n) found.push('Fibonacci');
  }
  if (Number.isInteger(Math.log2(n))) found.push('Power of two');
  let factorial = 1;
  for (let k = 2; factorial < n; k++) factorial *= k;
  if (factorial === n) found.push('Factorial');
  const digits = String(n);
  if (n > 10 && digits === [...digits].reverse().join('')) found.push('Palindrome');
  if (n > 9 && [...digits].reduce((sum, d) => sum + Number(d) ** digits.length, 0) === n) found.push('Narcissistic');
  return found;
}

export function getNumberFacts(n: number): NumberFacts {
  if (!Number.isInteger(n) || n < 1 || n > MAX_PASSPORT) {
    throw new RangeError(`n must be a whole number from 1 to ${MAX_PASSPORT}`);
  }
  const counts = new Map<number, number>();
  for (const p of primeFactorization(n)) counts.set(p, (counts.get(p) ?? 0) + 1);
  const factors = [...counts];
  const s = aliquotSum(n);
  const collatz = computeCollatzSequence(n);
  const record = getRecordInfo(n);

  return {
    n,
    factors,
    isPrime: factors.length === 1 && factors[0]?.[1] === 1,
    divisorCount: factors.reduce((product, [, exponent]) => product * (exponent + 1), 1),
    aliquotSum: s,
    classification: n > 1 ? classify(n, s) : 'deficient',
    friend: s !== n && s > 1 && aliquotSum(s) === n ? s : null,
    collatzSteps: collatz.totalStoppingTime,
    collatzPeak: collatz.peak,
    isStepsRecord: record.isStoppingTimeRecord,
    isPeakRecord: record.isPeakRecord,
    families: families(n),
    binary: n.toString(2),
  };
}
