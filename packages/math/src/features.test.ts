import { describe, expect, it } from 'vitest';
import {
  climbStep,
  factorBig,
  findAliquotCycles,
  findDriver,
  followRule,
  getNumberFacts,
  isProbablePrime,
  scanRule,
  aliquotSum,
} from './index';

const product = (factors: readonly (readonly [bigint, number])[]) =>
  factors.reduce((n, [p, e]) => n * p ** BigInt(e), 1n);

describe('factorBig', () => {
  it('splits numbers past 2^53 into primes', () => {
    const cases = [
      2n ** 67n - 1n, // 193707721 × 761838257287
      (10n ** 9n + 7n) ** 2n,
      1000000000000037n * 1000000000000091n,
      2n ** 4n * 3n ** 5n * 10000000000000061n,
    ];
    for (const n of cases) {
      const factors = factorBig(n) ?? [];
      expect(product(factors)).toBe(n);
      expect(factors.every(([p]) => isProbablePrime(p))).toBe(true);
    }
    expect(factorBig(2n ** 67n - 1n)).toEqual([[193707721n, 1], [761838257287n, 1]]);
  });

  it('gives up when the time budget runs out', () => {
    const hard = (10n ** 39n + 3n) * (10n ** 40n + 121n);
    expect(factorBig(hard, 50)).toBeNull();
  });
});

describe('climbStep', () => {
  it('agrees with the exact small-number sum', () => {
    for (let n = 2; n < 3000; n++) expect(climbStep(BigInt(n))?.next).toBe(BigInt(aliquotSum(n)));
  });

  it('names the driver behind a climb', () => {
    expect(findDriver([[2n, 1], [3n, 1], [101n, 1]])).toEqual({ label: '2·3', effect: 'rise' });
    expect(findDriver([[2n, 2], [7n, 1]])).toEqual({ label: '2²·7', effect: 'rise' });
    expect(findDriver([[2n, 1], [5n, 1]])).toEqual({ label: '2', effect: 'fall' });
    expect(findDriver([[3n, 1], [5n, 1]])).toBeNull();
  });
});

describe('findAliquotCycles', () => {
  it('finds every known cycle below one million', () => {
    const cycles = findAliquotCycles(1_000_000);
    const ofLength = (k: number) => cycles.filter((c) => c.length === k);
    expect(ofLength(1)).toEqual([[6], [28], [496], [8128]]);
    expect(ofLength(2)).toHaveLength(40);
    expect(ofLength(2).slice(0, 3)).toEqual([[220, 284], [1184, 1210], [2620, 2924]]);
    expect(ofLength(5)).toEqual([[12496, 14288, 15472, 14536, 14264]]);
    expect(ofLength(28)[0]?.[0]).toBe(14316);
    expect(cycles).toHaveLength(46);
  });

  it('includes a cycle only once all its members fit', () => {
    expect(findAliquotCycles(283)).toEqual([[6], [28]]);
    expect(findAliquotCycles(284)).toEqual([[6], [28], [220, 284]]);
  });
});

describe('Collatz rules', () => {
  it('finds only 4-2-1 for the classic rule', () => {
    const scan = scanRule({ multiplier: 3, offset: 1 }, 5000);
    expect(scan.cycles).toEqual([{ members: [1, 4, 2], basin: 5000 }]);
    expect(scan.escaped).toBe(0);
  });

  it('finds the three known loops of 3n-1', () => {
    const scan = scanRule({ multiplier: 3, offset: -1 }, 5000);
    expect(scan.cycles.map((c) => [c.members[0], c.members.length])).toEqual([[1, 2], [5, 5], [17, 18]]);
    expect(scan.cycles.reduce((sum, c) => sum + c.basin, 0)).toBe(5000);
  });

  it('finds the 5n+1 loops and reports escapes', () => {
    const scan = scanRule({ multiplier: 5, offset: 1 }, 1000);
    expect(scan.cycles.map((c) => c.members[0])).toEqual([1, 13, 17]);
    expect(scan.firstEscaped).toBe(7);
    expect(scan.escaped + scan.cycles.reduce((sum, c) => sum + c.basin, 0)).toBe(1000);
    expect(followRule(7, { multiplier: 5, offset: 1 }).outcome).toBe('escaped');
    expect(followRule(13, { multiplier: 5, offset: 1 })).toMatchObject({ outcome: 'cycle', cycleStart: 0 });
  });
});

describe('getNumberFacts', () => {
  it('describes 220', () => {
    expect(getNumberFacts(220)).toMatchObject({
      factors: [[2, 2], [5, 1], [11, 1]],
      divisorCount: 12,
      aliquotSum: 284,
      classification: 'abundant',
      friend: 284,
      isPrime: false,
    });
  });

  it('recognises number families', () => {
    expect(getNumberFacts(144).families).toEqual(['Square', 'Fibonacci']);
    expect(getNumberFacts(153).families).toEqual(['Triangular', 'Narcissistic']);
    expect(getNumberFacts(120).families).toEqual(['Triangular', 'Factorial']);
    expect(getNumberFacts(1).friend).toBeNull();
    expect(getNumberFacts(999_999_937).isPrime).toBe(true);
  });
});
