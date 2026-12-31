/**
 * Collatz conjecture mathematics
 * The 3n+1 problem: if n is even, divide by 2; if n is odd, multiply by 3 and add 1
 */

export type TruncationReason = 'overflow' | 'maxIterations';

export interface CollatzResult {
  readonly startValue: number;
  readonly chain: readonly number[];
  /** Steps until the first value below n ("classic" stopping time). */
  readonly stoppingTime: number;
  /** Steps to reach 1 (total stopping time). Equals chain.length - 1. */
  readonly totalStoppingTime: number;
  readonly peak: number;
  readonly peakIndex: number;
  readonly terminated: boolean;
  readonly truncated: boolean;
  readonly truncationReason?: TruncationReason;
}

export const DEFAULT_MAX_ITERATIONS = 10000;

/** Largest odd value whose 3n+1 still fits in a safe integer. */
const OVERFLOW_THRESHOLD = Math.floor((Number.MAX_SAFE_INTEGER - 1) / 3);

export function isValidCollatzInput(n: number): boolean {
  return Number.isSafeInteger(n) && n >= 1;
}

function assertValidInput(n: number): void {
  if (!isValidCollatzInput(n)) {
    throw new RangeError(`Collatz requires a positive safe integer, received ${String(n)}`);
  }
}

/** True when applying 3n+1 to n would leave the safe-integer range. */
export function wouldOverflow(n: number): boolean {
  return n % 2 === 1 && n > OVERFLOW_THRESHOLD;
}

/**
 * Single Collatz iteration: n -> n/2 if even, n -> 3n+1 if odd.
 * Throws on invalid input or when the result would overflow.
 */
export function collatzStep(n: number): number {
  assertValidInput(n);
  if (wouldOverflow(n)) {
    throw new RangeError(`3n+1 overflows the safe-integer range for n = ${n}`);
  }
  return n % 2 === 0 ? n / 2 : 3 * n + 1;
}

/**
 * Compute the full Collatz sequence from n to 1.
 * Throws RangeError for non-positive or non-safe-integer input.
 */
export function computeCollatzSequence(
  n: number,
  maxIterations: number = DEFAULT_MAX_ITERATIONS
): CollatzResult {
  assertValidInput(n);

  const chain: number[] = [n];
  let current = n;
  let stoppingTime = -1;
  let peak = n;
  let peakIndex = 0;
  let truncationReason: TruncationReason | undefined;

  while (current !== 1) {
    if (chain.length - 1 >= maxIterations) {
      truncationReason = 'maxIterations';
      break;
    }
    if (wouldOverflow(current)) {
      truncationReason = 'overflow';
      break;
    }

    current = current % 2 === 0 ? current / 2 : 3 * current + 1;
    chain.push(current);

    if (current > peak) {
      peak = current;
      peakIndex = chain.length - 1;
    }
    if (stoppingTime === -1 && current < n) {
      stoppingTime = chain.length - 1;
    }
  }

  const terminated = current === 1;
  const totalStoppingTime = chain.length - 1;

  return {
    startValue: n,
    chain,
    stoppingTime: stoppingTime === -1 ? totalStoppingTime : stoppingTime,
    totalStoppingTime,
    peak,
    peakIndex,
    terminated,
    truncated: !terminated,
    truncationReason,
  };
}
