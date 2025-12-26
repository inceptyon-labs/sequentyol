/**
 * Aliquot sum core algorithms
 * Implements efficient divisor computation and classification
 */

import { getPrimesUpTo } from './primes';

export type Classification = 'deficient' | 'perfect' | 'abundant';

/**
 * Computes proper divisors of n (all divisors excluding n itself)
 * Time complexity: O(√n)
 * @param n - positive integer
 * @returns array of proper divisors in ascending order
 */
export function properDivisors(n: number): number[] {
  if (n <= 1) return [];

  const divisors = new Set<number>([1]);
  const sqrtN = Math.floor(Math.sqrt(n));

  for (let i = 2; i <= sqrtN; i++) {
    if (n % i === 0) {
      divisors.add(i);
      const complement = n / i;
      if (complement !== n) {
        divisors.add(complement);
      }
    }
  }

  return Array.from(divisors).sort((a, b) => a - b);
}

/**
 * Computes the aliquot sum s(n) - sum of proper divisors
 * Time complexity: O(√n)
 * @param n - positive integer
 * @returns sum of proper divisors (0 for n <= 1)
 */
export function aliquotSum(n: number): number {
  if (n <= 1) return 0;

  let remaining = n;
  let sigma = 1;
  const primes = getPrimesUpTo(Math.floor(Math.sqrt(n)) + 1);

  for (const prime of primes) {
    if (prime * prime > remaining) {
      break;
    }

    if (remaining % prime === 0) {
      let term = 1;
      let power = 1;

      while (remaining % prime === 0) {
        power *= prime;
        term += power;
        remaining /= prime;
      }

      sigma *= term;
    }
  }

  if (remaining > 1) {
    sigma *= (1 + remaining);
  }

  return sigma - n;
}

/**
 * Classifies a number based on its aliquot sum
 * @param n - the number to classify
 * @param s - aliquot sum s(n)
 * @returns classification type
 */
export function classify(n: number, s: number): Classification {
  if (s < n) return 'deficient';
  if (s === n) return 'perfect';
  return 'abundant';
}

/**
 * Checks if n is a prime number
 * @param n - positive integer
 * @returns true if n is prime
 */
export function isPrime(n: number): boolean {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;

  const sqrtN = Math.floor(Math.sqrt(n));
  for (let i = 5; i <= sqrtN; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }

  return true;
}

/**
 * Computes sigma(n) - sum of all divisors including n
 * @param n - positive integer
 * @returns sum of all divisors
 */
export function sigmaDivisors(n: number): number {
  if (n <= 1) return n;
  return aliquotSum(n) + n;
}

/**
 * Computes the abundance of n: sigma(n) - 2n
 * @param n - positive integer
 * @returns abundance value (negative = deficient, 0 = perfect, positive = abundant)
 */
export function abundance(n: number): number {
  const sigma = sigmaDivisors(n);
  return sigma - 2 * n;
}

/**
 * Computes the abundancy index: sigma(n) / n
 * @param n - positive integer
 * @returns abundancy index (ratio of sum of divisors to n)
 */
export function abundancyIndex(n: number): number {
  if (n === 0) return 0;
  return sigmaDivisors(n) / n;
}

/**
 * Checks if n is a perfect power (n = a^b where b > 1)
 * @param n - positive integer
 * @returns true if n is a perfect power
 */
export function isPerfectPower(n: number): boolean {
  if (n <= 1) return false;

  // Check for perfect squares, cubes, etc.
  for (let exp = 2; exp <= Math.floor(Math.log2(n)); exp++) {
    const base = Math.pow(n, 1 / exp);
    const roundedBase = Math.round(base);
    if (Math.pow(roundedBase, exp) === n) {
      return true;
    }
  }
  return false;
}

/**
 * Checks if n is semiprime (product of exactly two primes)
 * @param n - positive integer
 * @returns true if n is semiprime
 */
export function isSemiprime(n: number): boolean {
  if (n <= 1) return false;

  let factorCount = 0;
  let temp = n;

  for (let i = 2; i * i <= temp; i++) {
    while (temp % i === 0) {
      factorCount++;
      temp = temp / i;
      if (factorCount > 2) return false;
    }
  }

  if (temp > 1) factorCount++;

  return factorCount === 2;
}

/**
 * Gets prime factorization of n
 * @param n - positive integer
 * @returns array of prime factors (with repetition)
 */
export function primeFactorization(n: number): number[] {
  if (n <= 1) return [];

  const factors: number[] = [];
  let remaining = n;
  const primes = getPrimesUpTo(Math.floor(Math.sqrt(n)) + 1);

  for (const prime of primes) {
    if (prime * prime > remaining) {
      break;
    }
    while (remaining % prime === 0) {
      factors.push(prime);
      remaining /= prime;
    }
  }

  if (remaining > 1) {
    factors.push(remaining);
  }

  return factors;
}

// Known colossally abundant numbers (first 20)
const COLOSSALLY_ABUNDANT = new Set([
  2, 6, 12, 60, 120, 360, 2520, 5040, 55440, 720720,
  1441440, 4324320, 21621600, 367567200, 6983776800,
  160626866400, 321253732800, 9316358251200, 288807105787200, 2021649740510400
]);

/**
 * Checks if n is a colossally abundant number
 * @param n - positive integer
 * @returns true if n is colossally abundant
 */
export function isColossallyAbundant(n: number): boolean {
  return COLOSSALLY_ABUNDANT.has(n);
}

/**
 * Checks if two numbers form an amicable pair
 * Amicable numbers are pairs (a, b) where s(a) = b and s(b) = a, and a ≠ b
 * @param a - first number
 * @param b - second number
 * @returns true if a and b are amicable
 */
export function areAmicable(a: number, b: number): boolean {
  if (a === b || a <= 0 || b <= 0) return false;
  const sa = aliquotSum(a);
  const sb = aliquotSum(b);
  return sa === b && sb === a;
}

/**
 * Gets detailed properties of a number
 * @param n - positive integer
 * @returns object with various number properties
 */
export interface NumberProperties {
  isPrime: boolean;
  isSemiprime: boolean;
  isPerfectPower: boolean;
  abundance: number;
  abundancyIndex: number;
  divisorCount: number;
  isEven: boolean;
  isSquare: boolean;
  isColossallyAbundant: boolean;
}

export function getNumberProperties(n: number): NumberProperties {
  const divisors = properDivisors(n);
  const sigma = sigmaDivisors(n);

  return {
    isPrime: isPrime(n),
    isSemiprime: isSemiprime(n),
    isPerfectPower: isPerfectPower(n),
    abundance: sigma - 2 * n,
    abundancyIndex: n > 0 ? sigma / n : 0,
    divisorCount: divisors.length + 1, // including n itself
    isEven: n % 2 === 0,
    isSquare: Number.isInteger(Math.sqrt(n)),
    isColossallyAbundant: isColossallyAbundant(n),
  };
}
