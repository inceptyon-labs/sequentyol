/**
 * Factoring for numbers past the safe-integer range: trial division for small
 * primes, Pollard rho for medium ones, then elliptic curves (ECM), whose cost
 * depends on the size of the factor found rather than on the number itself.
 */

import { getPrimesUpTo } from './sieve';

export type Factor = readonly [prime: bigint, exponent: number];

const TRIAL_LIMIT = 5000;
const RHO_STEPS = 60_000;
/** Bases that make Miller-Rabin exact below 3.3e24; larger results are probable primes. */
const WITNESSES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n];
/** Stage 1 bound and curve count, tuned for factors of roughly 12, 15, 20, 25 and 30 digits. */
const ECM_LEVELS: readonly (readonly [bound: number, curves: number])[] = [
  [400, 12],
  [2_000, 30],
  [11_000, 90],
  [50_000, 220],
  [250_000, 500],
];
const ECM_STAGE_2_RATIO = 60;
const WHEEL = 210;

class OutOfTime extends Error {}

const now = () => performance.now();

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

function powMod(base: bigint, exponent: bigint, modulus: bigint): bigint {
  let result = 1n;
  let b = base % modulus;
  for (let e = exponent; e > 0n; e >>= 1n) {
    if (e & 1n) result = (result * b) % modulus;
    b = (b * b) % modulus;
  }
  return result;
}

export function isProbablePrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of WITNESSES) if (n % p === 0n) return n === p;
  let d = n - 1n;
  let twos = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    twos++;
  }
  return WITNESSES.every((a) => {
    let x = powMod(a, d, n);
    if (x === 1n || x === n - 1n) return true;
    for (let i = 1; i < twos; i++) {
      x = (x * x) % n;
      if (x === n - 1n) return true;
    }
    return false;
  });
}

function integerSqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  while (true) {
    const next = (x + n / x) >> 1n;
    if (next >= x) return x;
    x = next;
  }
}

/** Brent's variant of Pollard rho. Returns null when `steps` run out. */
function rho(n: bigint, steps: number): bigint | null {
  for (let c = 1n; c < 4n; c++) {
    let y = 2n;
    let x = y;
    let saved = y;
    let g = 1n;
    let product = 1n;
    let used = 0;
    for (let r = 1; g === 1n && used < steps; r *= 2) {
      x = y;
      for (let i = 0; i < r; i++) y = (y * y + c) % n;
      for (let k = 0; k < r && g === 1n; k += 64) {
        saved = y;
        for (let i = 0; i < Math.min(64, r - k); i++) {
          y = (y * y + c) % n;
          product = (product * (x - y)) % n;
        }
        g = gcd(product, n);
      }
      used += r;
    }
    if (g === n) {
      g = 1n;
      while (g === 1n) {
        saved = (saved * saved + c) % n;
        g = gcd(x - saved, n);
      }
    }
    if (g !== 1n && g !== n) return g;
    if (g === 1n) return null;
  }
  return null;
}

interface Point {
  readonly x: bigint;
  readonly z: bigint;
}

/** One curve in Montgomery form, chosen by Suyama's parametrisation. */
function tryCurve(n: bigint, sigma: bigint, bound: number, deadline: number): bigint | null {
  const mod = (v: bigint) => {
    const r = v % n;
    return r < 0n ? r + n : r;
  };
  const u = mod(sigma * sigma - 5n);
  const v = mod(4n * sigma);
  const u3 = mod(u * u * u);
  const denominator = mod(16n * u3 * v);
  const shared = gcd(denominator, n);
  if (shared !== 1n) return shared === n ? null : shared;
  const a24 = mod(mod((v - u) ** 3n * (3n * u + v)) * invert(denominator, n));

  const double = ({ x, z }: Point): Point => {
    const s = ((x + z) * (x + z)) % n;
    const d = ((x - z) * (x - z)) % n;
    const t = s - d;
    return { x: (s * d) % n, z: (t * (d + a24 * t)) % n };
  };
  const add = (p: Point, q: Point, difference: Point): Point => {
    const a = (p.x - p.z) * (q.x + q.z);
    const b = (p.x + p.z) * (q.x - q.z);
    const s = (a + b) % n;
    const d = (a - b) % n;
    return { x: (difference.z * ((s * s) % n)) % n, z: (difference.x * ((d * d) % n)) % n };
  };
  const multiply = (k: number, p: Point): Point => {
    if (k === 1) return p;
    let low = p;
    let high = double(p);
    for (let bit = 30 - Math.clz32(k); bit >= 0; bit--) {
      if ((k >> bit) & 1) {
        low = add(low, high, p);
        high = double(high);
      } else {
        high = add(low, high, p);
        low = double(low);
      }
    }
    return low;
  };

  let q: Point = { x: u3, z: mod(v * v * v) };
  const stage2Bound = bound * ECM_STAGE_2_RATIO;
  const primes = getPrimesUpTo(stage2Bound);
  let index = 0;
  for (; index < primes.length; index++) {
    const p = primes[index] as number;
    if (p > bound) break;
    let power = p;
    while (power * p <= bound) power *= p;
    q = multiply(power, q);
    if ((index & 63) === 0 && now() > deadline) throw new OutOfTime();
  }
  let g = gcd(q.z, n);
  if (g !== 1n) return g === n ? null : g;

  // Stage 2 catches one extra prime p = giant * 210 ± baby.
  const babies: (Point | undefined)[] = [];
  for (let j = 1; j < WHEEL / 2; j += 2) {
    if (j % 3 !== 0 && j % 5 !== 0 && j % 7 !== 0) babies[j] = multiply(j, q);
  }
  const step = multiply(WHEEL, q);
  let giantIndex = Math.max(1, Math.round(bound / WHEEL));
  let previous = giantIndex > 1 ? multiply(WHEEL * (giantIndex - 1), q) : null;
  let giant = multiply(WHEEL * giantIndex, q);
  let product = 1n;
  for (; index < primes.length; index++) {
    const p = primes[index] as number;
    if (p > stage2Bound) break;
    while (p > giantIndex * WHEEL + WHEEL / 2) {
      const next = previous ? add(giant, step, previous) : double(giant);
      previous = giant;
      giant = next;
      giantIndex++;
      if (now() > deadline) throw new OutOfTime();
    }
    const baby = babies[Math.abs(p - giantIndex * WHEEL)];
    if (baby) product = (product * (giant.x * baby.z - baby.x * giant.z)) % n;
  }
  g = gcd(product, n);
  return g === 1n || g === n ? null : g;
}

function invert(a: bigint, n: bigint): bigint {
  let [r0, r1] = [n, a % n];
  let [t0, t1] = [0n, 1n];
  while (r1 !== 0n) {
    const quotient = r0 / r1;
    [r0, r1] = [r1, r0 - quotient * r1];
    [t0, t1] = [t1, t0 - quotient * t1];
  }
  return t0 < 0n ? t0 + n : t0;
}

/** Some non-trivial factor of a composite with no small prime factors. */
function split(n: bigint, deadline: number): bigint {
  const root = integerSqrt(n);
  if (root * root === n) return root;
  const medium = rho(n, RHO_STEPS);
  if (medium) return medium;
  let sigma = 6n;
  for (const [bound, curves] of ECM_LEVELS) {
    for (let i = 0; i < curves; i++) {
      if (now() > deadline) throw new OutOfTime();
      const factor = tryCurve(n, sigma++, bound, deadline);
      if (factor) return factor;
    }
  }
  throw new OutOfTime();
}

/**
 * Prime factorisation in ascending order, or null when it is not finished
 * within `budgetMs`.
 */
export function factorBig(n: bigint, budgetMs = Infinity): Factor[] | null {
  if (n < 2n) return [];
  const deadline = now() + budgetMs;
  const counts = new Map<bigint, number>();
  const record = (p: bigint) => counts.set(p, (counts.get(p) ?? 0) + 1);

  let rest = n;
  for (const p of getPrimesUpTo(TRIAL_LIMIT)) {
    if (p > TRIAL_LIMIT) break;
    const prime = BigInt(p);
    if (prime * prime > rest) break;
    while (rest % prime === 0n) {
      record(prime);
      rest /= prime;
    }
  }

  const pending = rest > 1n ? [rest] : [];
  try {
    while (pending.length > 0) {
      const part = pending.pop() as bigint;
      if (part < BigInt(TRIAL_LIMIT) ** 2n || isProbablePrime(part)) {
        record(part);
        continue;
      }
      const factor = split(part, deadline);
      pending.push(factor, part / factor);
    }
  } catch (error) {
    if (error instanceof OutOfTime) return null;
    throw error;
  }
  return [...counts].sort(([a], [b]) => (a < b ? -1 : 1));
}
