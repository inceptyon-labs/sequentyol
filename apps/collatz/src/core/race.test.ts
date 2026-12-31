import { describe, expect, it } from 'vitest';
import { computeCollatzSequence } from '@sequentyol/math';
import { assignLanes, describeFinish, raceLength, standingsAt } from './race';

const runners = (...numbers: number[]) => numbers.map((n) => computeCollatzSequence(n));

describe('standingsAt', () => {
  it('ranks finishers by fewest steps and keeps the line-up order for the rest', () => {
    const race = runners(27, 871, 97, 6);
    expect(standingsAt(race, 0).map((s) => [s.n, s.value, s.place])).toEqual([
      [27, 27, null],
      [871, 871, null],
      [97, 97, null],
      [6, 6, null],
    ]);
    expect(standingsAt(race, 111.9).map((s) => [s.n, s.step, s.place])).toEqual([
      [6, 8, 1],
      [27, 111, 2],
      [871, 111, null],
      [97, 111, null],
    ]);
    expect(standingsAt(race, raceLength(race)).map((s) => s.n)).toEqual([6, 27, 97, 871]);
  });

  it('shares a place between equal step counts', () => {
    // 12 and 13 both take 9 steps, 5 takes 5, 7 takes 16.
    expect(standingsAt(runners(7, 12, 13, 5), 16).map((s) => [s.n, s.place])).toEqual([[5, 1], [12, 2], [13, 2], [7, 4]]);
  });

  it('never ranks a runner that stopped before reaching 1', () => {
    const race = runners(319804831, 27, 97);
    const last = standingsAt(race, raceLength(race));
    expect(last.map((s) => [s.n, s.status, s.place])).toEqual([
      [27, 'finished', 1],
      [97, 'finished', 2],
      [319804831, 'stopped', null],
    ]);
    expect(describeFinish(race)).toContain('319,804,831 stopped after 129 steps without reaching 1.');
  });
});

describe('assignLanes', () => {
  it('keeps each runner in its lane when others leave and join', () => {
    const first = assignLanes(new Map(), [27, 97, 871]);
    const second = assignLanes(first, [27, 871, 6171]);
    expect(Object.fromEntries(second)).toEqual({ 27: 0, 871: 2, 6171: 1 });
  });
});
