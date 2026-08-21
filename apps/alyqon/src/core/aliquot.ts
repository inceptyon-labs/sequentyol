/**
 * Aliquot sum core algorithms
 * Divisor enumeration and primality come from @sequentyol/math; this module
 * adds the sieve-backed sigma computation and number classifications.
 */

import { isPrime, properDivisors } from '@sequentyol/math';
import { getPrimesUpTo } from './primes';

export type Classification = 'deficient' | 'perfect' | 'abundant';

/**
 * Computes the aliquot sum s(n) - sum of proper divisors - via prime factorization.
 */
export function aliquotSum(n: number): number {
  if (n <= 1) return 0;

  let remaining = n;
  let sigma = 1;
  const primes = getPrimesUpTo(Math.floor(Math.sqrt(n)) + 1);

  for (const prime of primes) {
    if (prime * prime > remaining) break;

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
    sigma *= 1 + remaining;
  }

  return sigma - n;
}

/**
 * Classifies a number based on its aliquot sum
 */
export function classify(n: number, s: number): Classification {
  if (s < n) return 'deficient';
  if (s === n) return 'perfect';
  return 'abundant';
}

/**
 * Computes sigma(n) - sum of all divisors including n
 */
function sigmaDivisors(n: number): number {
  if (n <= 1) return n;
  return aliquotSum(n) + n;
}

/**
 * Checks if n is a perfect power (n = a^b where b > 1)
 */
function isPerfectPower(n: number): boolean {
  if (n <= 1) return false;
  for (let exp = 2; exp <= Math.floor(Math.log2(n)); exp++) {
    const roundedBase = Math.round(Math.pow(n, 1 / exp));
    if (Math.pow(roundedBase, exp) === n) return true;
  }
  return false;
}

/**
 * Checks if n is semiprime (product of exactly two primes)
 */
function isSemiprime(n: number): boolean {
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
 * Gets prime factorization of n (with repetition)
 */
export function primeFactorization(n: number): number[] {
  if (n <= 1) return [];

  const factors: number[] = [];
  let remaining = n;
  const primes = getPrimesUpTo(Math.floor(Math.sqrt(n)) + 1);

  for (const prime of primes) {
    if (prime * prime > remaining) break;
    while (remaining % prime === 0) {
      factors.push(prime);
      remaining /= prime;
    }
  }

  if (remaining > 1) factors.push(remaining);
  return factors;
}

// Known colossally abundant numbers (first 20)
const COLOSSALLY_ABUNDANT = new Set([
  2, 6, 12, 60, 120, 360, 2520, 5040, 55440, 720720,
  1441440, 4324320, 21621600, 367567200, 6983776800,
  160626866400, 321253732800, 9316358251200, 288807105787200, 2021649740510400,
]);

export function isColossallyAbundant(n: number): boolean {
  return COLOSSALLY_ABUNDANT.has(n);
}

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
