/**
 * Memoization cache for aliquot sum computations
 */

import { aliquotSum } from './aliquot';

export class AliquotCache {
  private cache: Map<number, number>;
  private maxSize: number;

  constructor(maxSize = 10000) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  /**
   * Get aliquot sum with memoization
   * @param n - positive integer
   * @returns cached or computed aliquot sum
   */
  get(n: number): number {
    const cached = this.cache.get(n);
    if (cached !== undefined) {
      return cached;
    }

    const value = aliquotSum(n);
    this.set(n, value);
    return value;
  }

  /**
   * Store aliquot sum in cache
   * Implements LRU eviction when cache is full
   */
  private set(n: number, value: number): void {
    if (this.cache.size >= this.maxSize) {
      // Remove oldest entry (first key)
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }
    this.cache.set(n, value);
  }

  /**
   * Check if value is cached
   */
  has(n: number): boolean {
    return this.cache.has(n);
  }

  /**
   * Clear all cached values
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Export cache for serialization
   */
  export(): Record<string, number> {
    const obj: Record<string, number> = {};
    this.cache.forEach((value, key) => {
      obj[key.toString()] = value;
    });
    return obj;
  }

  /**
   * Import cache from serialized data
   */
  import(data: Record<string, number>): void {
    this.cache.clear();
    Object.entries(data).forEach(([key, value]) => {
      this.cache.set(Number(key), value);
    });
  }
}

// Global cache instance
export const globalCache = new AliquotCache();
