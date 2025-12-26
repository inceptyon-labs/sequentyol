/**
 * Lightweight prime utilities with caching.
 * Enough for divisor computations up to tens of billions.
 */

const primes: number[] = [2, 3];
let maxGenerated = 3;

function isPrimeCandidate(n: number): boolean {
  const limit = Math.floor(Math.sqrt(n));
  for (const p of primes) {
    if (p > limit) break;
    if (n % p === 0) {
      return false;
    }
  }
  return true;
}

function generateUpTo(limit: number): void {
  if (limit <= maxGenerated) return;
  let candidate = maxGenerated + 1;
  if (candidate % 2 === 0) candidate++;

  while (candidate <= limit) {
    if (isPrimeCandidate(candidate)) {
      primes.push(candidate);
    }
    candidate += 2; // skip even numbers
  }
  maxGenerated = limit;
}

/**
 * Returns the list of primes up to the provided limit (inclusive).
 * The returned array is shared; do not mutate.
 */
export function getPrimesUpTo(limit: number): readonly number[] {
  if (limit > maxGenerated) {
    generateUpTo(limit);
  }
  return primes;
}
