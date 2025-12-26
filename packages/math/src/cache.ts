/**
 * Generic memoization cache for expensive computations
 */

export class ComputationCache<K, V> {
  private cache: Map<K, V>;
  private maxSize: number;

  constructor(maxSize: number = 10000) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  get(key: K): V | undefined {
    return this.cache.get(key);
  }

  set(key: K, value: V): void {
    // Simple eviction: clear half the cache when full
    if (this.cache.size >= this.maxSize) {
      const keysToDelete = Array.from(this.cache.keys()).slice(0, this.maxSize / 2);
      for (const k of keysToDelete) {
        this.cache.delete(k);
      }
    }
    this.cache.set(key, value);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

/**
 * Simple function memoization helper
 */
export function memoize<T extends (...args: number[]) => number>(
  fn: T,
  maxSize: number = 10000
): T {
  const cache = new ComputationCache<string, number>(maxSize);

  return ((...args: number[]) => {
    const key = args.join(',');
    const cached = cache.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}
