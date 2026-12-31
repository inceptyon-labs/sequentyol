/**
 * Aliquot sequence iteration with cycle detection
 */

import type { AliquotCache } from './aliquotCache';

export interface SequenceResult {
  chain: number[];
  cycle: number[] | null;
  terminated: boolean;
  perfect: boolean;
  /** Stopped because a value exceeded `maxValue` */
  truncated: boolean;
  overflowValue?: number;
  /** Stopped because `maxIterations` was reached */
  capped: boolean;
}

export type SequenceOutcome = 'perfect' | 'amicable' | 'sociable' | 'terminates' | 'incomplete';

export interface IterateOptions {
  maxValue?: number;
}

function finished(chain: number[], partial: Partial<SequenceResult>): SequenceResult {
  return {
    chain,
    cycle: null,
    terminated: false,
    perfect: false,
    truncated: false,
    capped: false,
    ...partial,
  };
}

/**
 * Iterates the aliquot sequence starting from n.
 * Detects termination (1 -> 0), cycles, value overflow, and the step cap.
 */
export function iterateAliquot(
  n: number,
  cache: AliquotCache,
  maxIterations = 256,
  options?: IterateOptions
): SequenceResult {
  if (n <= 0) {
    return finished([n], { terminated: true });
  }

  const chain: number[] = [n];
  const seen = new Map<number, number>(); // value -> index in chain
  seen.set(n, 0);

  let current = n;
  const maxValue = options?.maxValue;

  for (let i = 0; i < maxIterations; i++) {
    const s = cache.get(current);

    if (current === 1 && s === 0) {
      chain.push(0);
      return finished(chain, { terminated: true });
    }

    if (s === current) {
      return finished(chain, { cycle: [current], perfect: true });
    }

    if (typeof maxValue === 'number' && Math.abs(s) > maxValue) {
      chain.push(s);
      return finished(chain, { truncated: true, overflowValue: s });
    }

    const seenIndex = seen.get(s);
    if (seenIndex !== undefined) {
      return finished(chain, { cycle: chain.slice(seenIndex) });
    }

    chain.push(s);
    seen.set(s, chain.length - 1);
    current = s;

    if (s === 0) {
      return finished(chain, { terminated: true });
    }
  }

  return finished(chain, { capped: true });
}

/**
 * Classifies how a sequence ended.
 */
export function analyzeSequence(result: SequenceResult): {
  outcome: SequenceOutcome;
  cycleLength: number;
} {
  if (result.perfect) return { outcome: 'perfect', cycleLength: 1 };
  if (result.cycle && result.cycle.length > 0) {
    const cycleLength = result.cycle.length;
    if (cycleLength === 1) return { outcome: 'perfect', cycleLength };
    if (cycleLength === 2) return { outcome: 'amicable', cycleLength };
    return { outcome: 'sociable', cycleLength };
  }
  if (result.terminated) return { outcome: 'terminates', cycleLength: 0 };
  return { outcome: 'incomplete', cycleLength: 0 };
}
