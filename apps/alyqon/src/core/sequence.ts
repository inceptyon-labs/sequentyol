/**
 * Aliquot sequence iteration with cycle detection
 */

import type { AliquotCache } from './cache';
import { classify } from './aliquot';

export interface SequenceResult {
  chain: number[];
  cycle: number[] | null;
  terminated: boolean;
  perfect: boolean;
  truncated?: boolean;
  overflowValue?: number;
}

/**
 * Iterates the aliquot sequence starting from n
 * Detects termination (reaching 1→0) or cycles
 * @param n - starting number
 * @param cache - aliquot sum cache
 * @param maxIterations - safety limit (default 256)
 * @returns sequence result with chain and cycle info
 */
export function iterateAliquot(
  n: number,
  cache: AliquotCache,
  maxIterations = 256,
  options?: {
    maxValue?: number;
  }
): SequenceResult {
  if (n <= 0) {
    return {
      chain: [n],
      cycle: null,
      terminated: true,
      perfect: false,
    };
  }

  const chain: number[] = [n];
  const seen = new Map<number, number>(); // value -> index in chain
  seen.set(n, 0);

  let current = n;

  const maxValue = options?.maxValue;

  for (let i = 0; i < maxIterations; i++) {
    const s = cache.get(current);

    // Check for termination: 1 → 0
    if (current === 1 && s === 0) {
      chain.push(0);
      return {
        chain,
        cycle: null,
        terminated: true,
        perfect: false,
      };
    }

    // Check for perfect number (s(n) = n, self-loop)
    if (s === current) {
      return {
        chain,
        cycle: [current],
        terminated: false,
        perfect: true,
      };
    }

    if (typeof maxValue === 'number' && Math.abs(s) > maxValue) {
      chain.push(s);
      return {
        chain,
        cycle: null,
        terminated: false,
        perfect: false,
        truncated: true,
        overflowValue: s,
      };
    }

    // Check if we've seen this value before (cycle detected)
    const seenIndex = seen.get(s);
    if (seenIndex !== undefined) {
      const cycle = chain.slice(seenIndex);
      return {
        chain,
        cycle,
        terminated: false,
        perfect: false,
      };
    }

    // Continue iteration
    chain.push(s);
    seen.set(s, chain.length - 1);
    current = s;

    // Safety check for termination at 0
    if (s === 0) {
      return {
        chain,
        cycle: null,
        terminated: true,
        perfect: false,
      };
    }
  }

  // Max iterations reached without cycle or termination
  return {
    chain,
    cycle: null,
    terminated: false,
    perfect: false,
  };
}

/**
 * Analyzes a sequence result to extract metadata
 * @param result - sequence result
 * @param cache - aliquot sum cache
 * @returns metadata including classifications
 */
export function analyzeSequence(
  result: SequenceResult,
  cache: AliquotCache
): {
  cycleType: 'none' | 'perfect' | 'amicable' | 'sociable';
  cycleLength: number;
  classifications: Map<number, ReturnType<typeof classify>>;
} {
  const classifications = new Map<number, ReturnType<typeof classify>>();

  // Classify each number in the chain
  result.chain.forEach((n) => {
    if (n > 0) {
      const s = cache.get(n);
      classifications.set(n, classify(n, s));
    }
  });

  // Determine cycle type
  let cycleType: 'none' | 'perfect' | 'amicable' | 'sociable' = 'none';
  let cycleLength = 0;

  if (result.perfect) {
    cycleType = 'perfect';
    cycleLength = 1;
  } else if (result.cycle && result.cycle.length > 0) {
    cycleLength = result.cycle.length;
    if (cycleLength === 1) {
      cycleType = 'perfect';
    } else if (cycleLength === 2) {
      cycleType = 'amicable';
    } else {
      cycleType = 'sociable';
    }
  }

  return {
    cycleType,
    cycleLength,
    classifications,
  };
}
