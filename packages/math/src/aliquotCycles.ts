/**
 * Exhaustive search for perfect, amicable and sociable numbers.
 */

export const MAX_CYCLE_SEARCH = 10_000_000;

/** Numbers handled between progress reports */
const BLOCK = 1 << 17;

/**
 * Every aliquot cycle whose members are all at most `limit`, each starting
 * from its smallest member. Cycles that wander above the limit are not found.
 */
export function findAliquotCycles(limit: number, onProgress?: (fraction: number) => void): number[][] {
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_CYCLE_SEARCH) {
    throw new RangeError(`limit must be a whole number from 1 to ${MAX_CYCLE_SEARCH}`);
  }

  // Sums of proper divisors, sieved block by block to stay inside the CPU cache.
  const sums = new Uint32Array(limit + 1);
  for (let from = 2; from <= limit; from += BLOCK) {
    const to = Math.min(limit, from + BLOCK - 1);
    for (let d = 1; d * d <= to; d++) {
      // Pairs (d, m) with d < m cover each divisor once; squares add d alone.
      let m = Math.max(d + 1, Math.ceil(from / d));
      for (let n = d * m; n <= to; n += d, m++) sums[n] = (sums[n] as number) + d + (d === 1 ? 0 : m);
      const square = d * d;
      if (d > 1 && square >= from && square <= to) sums[square] = (sums[square] as number) + d;
    }
    onProgress?.((0.9 * to) / limit);
  }

  // Each number has one successor, so stamping every walk finds each cycle once.
  const stamp = new Uint32Array(limit + 1);
  const cycles: number[][] = [];
  for (let start = 2; start <= limit; start++) {
    let n = start;
    while (n > 1 && n <= limit && stamp[n] === 0) {
      stamp[n] = start;
      n = sums[n] as number;
    }
    if (n <= 1 || n > limit || stamp[n] !== start) continue;
    const members = [n];
    for (let m = sums[n] as number; m !== n; m = sums[m] as number) members.push(m);
    const smallest = members.indexOf(members.reduce((a, b) => Math.min(a, b)));
    cycles.push([...members.slice(smallest), ...members.slice(0, smallest)]);
  }
  onProgress?.(1);
  return cycles.sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0));
}
