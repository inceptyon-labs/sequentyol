/**
 * Prime number utilities
 */

/**
 * Check if a number is prime using trial division
 */
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  if (n === 3) return true;
  if (n % 3 === 0) return false;

  const sqrt = Math.floor(Math.sqrt(n));
  for (let i = 5; i <= sqrt; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) {
      return false;
    }
  }
  return true;
}

/**
 * Get proper divisors of n (all divisors except n itself)
 */
export function properDivisors(n: number): number[] {
  if (n <= 1) return [];

  const divisors: number[] = [1];
  const sqrt = Math.floor(Math.sqrt(n));

  for (let i = 2; i <= sqrt; i++) {
    if (n % i === 0) {
      divisors.push(i);
      const complement = n / i;
      if (complement !== i && complement !== n) {
        divisors.push(complement);
      }
    }
  }

  return divisors.sort((a, b) => a - b);
}

/**
 * Sum of proper divisors (aliquot sum)
 */
export function sumOfDivisors(n: number): number {
  if (n <= 1) return 0;

  let sum = 1;
  const sqrt = Math.floor(Math.sqrt(n));

  for (let i = 2; i <= sqrt; i++) {
    if (n % i === 0) {
      sum += i;
      const complement = n / i;
      if (complement !== i) {
        sum += complement;
      }
    }
  }

  return sum;
}
