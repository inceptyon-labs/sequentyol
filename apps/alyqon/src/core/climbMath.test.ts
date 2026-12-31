import { climbStep, findDriver } from '@sequentyol/math';
import { describe, expect, it } from 'vitest';
import { driverStretches, findLoop, log10Big } from './climbMath';

function climb(start: bigint, count: number) {
  const terms = [];
  for (let value = start; terms.length < count; ) {
    const step = climbStep(value);
    if (!step) break;
    terms.push({ ...step, driver: findDriver(step.factors) });
    value = step.next;
  }
  return terms;
}

describe('log10Big', () => {
  it('matches Math.log10 for ordinary numbers', () => {
    for (const n of [1, 9, 10, 276, 123456789012345]) expect(log10Big(BigInt(n))).toBeCloseTo(Math.log10(n), 12);
    expect(log10Big(0n)).toBe(0);
  });

  it('stays finite and accurate past the range of Number', () => {
    expect(log10Big(10n ** 400n)).toBeCloseTo(400, 12);
    expect(log10Big(25n * 10n ** 399n)).toBeCloseTo(400 + Math.log10(2.5), 12);
  });
});

describe('driverStretches', () => {
  it('joins steps that keep the same driver', () => {
    const rise = { label: '2·3', effect: 'rise' } as const;
    const fall = { label: '2', effect: 'fall' } as const;
    const terms = [rise, rise, null, rise, fall, fall].map((driver) => ({ driver }));
    expect(driverStretches(terms)).toEqual([
      { ...rise, from: 0, to: 1 },
      { ...rise, from: 3, to: 3 },
      { ...fall, from: 4, to: 5 },
    ]);
  });

  it('finds the long 2²·7 climb of 276', () => {
    const [longest] = driverStretches(climb(276n, 100)).sort((a, b) => b.to - b.from - (a.to - a.from));
    expect(longest).toMatchObject({ label: '2²·7', effect: 'rise', from: 8 });
  });
});

describe('findLoop', () => {
  it('returns the part that repeats', () => {
    expect(findLoop(climb(25n, 2))).toEqual([6n]);
    expect(findLoop(climb(220n, 2))).toEqual([220n, 284n]);
    expect(findLoop(climb(276n, 5))).toBeNull();
  });
});
