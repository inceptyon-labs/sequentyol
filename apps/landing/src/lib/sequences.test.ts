import { describe, expect, it } from 'vitest';
import { listDivisors, parseWholeNumber } from './format';
import { getNumberFacts } from '@sequentyol/math';
import { aliquotView, collatzView, JOINS_UNSOLVED, UNSOLVED } from './sequences';

describe('sequence descriptions', () => {
  it('names each way an aliquot sequence can end', () => {
    const headline = (n: number) => aliquotView(n).headline;
    expect(headline(27)).toBe('Ends at 0 after 3 steps');
    expect(headline(28)).toBe('28 is a perfect number');
    expect(headline(25)).toBe('Reaches the perfect number 6 after 1 step');
    expect(headline(284)).toBe('220 and 284 are amicable');
    expect(headline(12496)).toBe('12,496 is in a loop of 5 numbers');
    expect(headline(276)).toBe('Grows past 1 trillion after 57 steps');
  });

  it('reports exact Collatz facts when the chart has to stop early', () => {
    const view = collatzView(getNumberFacts(319804831));
    expect(view.headline).toBe('592 steps to reach 1');
    expect(view.detail).toContain('1,414,236,446,719,942,480');
    expect(view).toMatchObject({ ending: 'cut', peakIndex: null });
    expect(view.note).toContain('step 129');
  });
});

describe('unsolved sequences', () => {
  const chainOf = (n: number) => aliquotView(n).chain;

  it('lists exactly the starts below 1,000 that join one of the five open cases', () => {
    const open = new Set(UNSOLVED.flatMap((n) => [...chainOf(n)]));
    const joined = Array.from({ length: 1000 }, (_, i) => i + 1).filter(
      (n) => aliquotView(n).ending === 'cut' && chainOf(n).some((value) => open.has(value))
    );
    expect(joined).toEqual([...UNSOLVED, ...JOINS_UNSOLVED].sort((a, b) => a - b));
  });

  it('says that nobody knows the ending only for those', () => {
    expect(aliquotView(276).detail).toContain('Nobody knows');
    expect(aliquotView(840).detail).not.toContain('Nobody knows');
  });
});

describe('number text', () => {
  it('reads grouped digits and rejects the rest', () => {
    expect(['27', ' 1,000 ', '10 000'].map((text) => parseWholeNumber(text, 1, 1e9))).toEqual([27, 1000, 10000]);
    for (const text of ['', '0', '1.5', '-3', '1e3', '1000000001']) expect(parseWholeNumber(text, 1, 1e9)).toBeNull();
  });

  it('lists divisors in order', () => {
    expect(listDivisors([[2, 2], [5, 1], [11, 1]])).toEqual([1, 2, 4, 5, 10, 11, 20, 22, 44, 55, 110, 220]);
  });
});
