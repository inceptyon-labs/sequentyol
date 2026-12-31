/**
 * Memoization cache for aliquot sum computations
 */

import { aliquotSum } from './aliquot';

export class AliquotCache {
  private readonly cache = new Map<number, number>();

  constructor(private readonly maxSize = 10_000) {}

  /** s(n), computed once and reused; the oldest entry is dropped when full. */
  get(n: number): number {
    const cached = this.cache.get(n);
    if (cached !== undefined) return cached;

    const value = aliquotSum(n);
    if (this.cache.size >= this.maxSize) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) this.cache.delete(oldest);
    }
    this.cache.set(n, value);
    return value;
  }
}

/** Large enough to hold every value visited by the biggest allowed range (50,000 numbers). */
export const globalCache = new AliquotCache(500_000);
