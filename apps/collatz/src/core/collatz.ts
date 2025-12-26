/**
 * Collatz conjecture mathematics
 * The 3n+1 problem: if n is even, divide by 2; if n is odd, multiply by 3 and add 1
 */

import { ComputationCache } from '@sequentyol/math';

// Cache for computed sequences
export const collatzCache = new ComputationCache<number, number>(50000);

/**
 * Single Collatz iteration: n -> n/2 if even, n -> 3n+1 if odd
 */
export function collatzStep(n: number): number {
  if (n <= 0) throw new Error('Collatz requires positive integers');
  return n % 2 === 0 ? n / 2 : 3 * n + 1;
}

/**
 * Compute the full Collatz sequence from n to 1
 */
export interface CollatzResult {
  startValue: number;
  chain: number[];
  stoppingTime: number; // Steps until first value < n
  totalStoppingTime: number; // Steps to reach 1
  peak: number; // Maximum value reached
  peakIndex: number; // Index where peak occurs
  terminated: boolean;
  truncated: boolean;
}

export function computeCollatzSequence(
  n: number,
  maxIterations: number = 10000
): CollatzResult {
  if (n <= 0) {
    return {
      startValue: n,
      chain: [],
      stoppingTime: 0,
      totalStoppingTime: 0,
      peak: n,
      peakIndex: 0,
      terminated: false,
      truncated: false,
    };
  }

  const chain: number[] = [n];
  let current = n;
  let stoppingTime = -1;
  let peak = n;
  let peakIndex = 0;

  for (let i = 0; i < maxIterations && current !== 1; i++) {
    current = collatzStep(current);
    chain.push(current);

    if (current > peak) {
      peak = current;
      peakIndex = chain.length - 1;
    }

    if (stoppingTime === -1 && current < n) {
      stoppingTime = i + 1;
    }
  }

  const terminated = current === 1;
  const truncated = !terminated;

  return {
    startValue: n,
    chain,
    stoppingTime: stoppingTime === -1 ? chain.length - 1 : stoppingTime,
    totalStoppingTime: terminated ? chain.length - 1 : chain.length - 1,
    peak,
    peakIndex,
    terminated,
    truncated,
  };
}

/**
 * Get stopping time classification for coloring
 */
export type StoppingTimeClass = 'quick' | 'normal' | 'long' | 'very-long' | 'record';

export function getStoppingTimeClass(stoppingTime: number): StoppingTimeClass {
  if (stoppingTime < 10) return 'quick';
  if (stoppingTime < 50) return 'normal';
  if (stoppingTime < 100) return 'long';
  if (stoppingTime < 200) return 'very-long';
  return 'record';
}
