import { describe, expect, it } from 'vitest';
import { AliquotCache, aliquotSum, analyzeSequence, iterateAliquot, primeFactorization } from './index';

describe('aliquotSum', () => {
  it('sums the proper divisors', () => {
    expect([1, 2, 6, 12, 28, 220, 284].map(aliquotSum)).toEqual([0, 1, 6, 16, 28, 284, 220]);
  });
});

describe('iterateAliquot', () => {
  const outcome = (n: number) => analyzeSequence(iterateAliquot(n, new AliquotCache()));

  it('recognises how known sequences end', () => {
    expect(outcome(6)).toEqual({ outcome: 'perfect', cycleLength: 1 });
    expect(outcome(220)).toEqual({ outcome: 'amicable', cycleLength: 2 });
    expect(outcome(12496)).toEqual({ outcome: 'sociable', cycleLength: 5 });
    expect(outcome(14316)).toEqual({ outcome: 'sociable', cycleLength: 28 });
    expect(outcome(138)).toEqual({ outcome: 'terminates', cycleLength: 0 });
  });

  it('gives the same answer when the cache is too small to hold the chain', () => {
    expect(iterateAliquot(138, new AliquotCache(3))).toEqual(iterateAliquot(138, new AliquotCache()));
  });
});

describe('primeFactorization', () => {
  it('returns factors with repetition', () => {
    expect(primeFactorization(360)).toEqual([2, 2, 2, 3, 3, 5]);
  });
});
