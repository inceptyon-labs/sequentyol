import { describe, expect, it } from 'vitest';
import { EMPTY_BOOK, kindOf, mergeLoops, parseBook } from './trophies';

const FIVE = [12496, 14288, 15472, 14536, 14264];
const save = (scannedLimit: unknown, loops: unknown) => JSON.stringify({ version: 1, scannedLimit, loops });

describe('parseBook', () => {
  it('restores a saved book in order', () => {
    expect(parseBook(save(100_000, [FIVE, [220, 284], [6]]))).toEqual({
      scannedLimit: 100_000,
      loops: [[6], [220, 284], FIVE],
    });
  });

  it('drops entries that are not real loops', () => {
    const fakes = [[7], [220, 285], [284, 220], [6, 6], [220], [], ['6'], [0], [1.5], null, [33550336]];
    expect(parseBook(save(1000, [...fakes, [28], [28]])).loops).toEqual([[28]]);
  });

  it('ignores unknown limits, versions and junk', () => {
    expect(parseBook(save(5, [[6]]))).toEqual({ scannedLimit: 0, loops: [[6]] });
    for (const json of ['', '{', 'null', '[]', '{"version":2,"loops":[[6]]}']) expect(parseBook(json)).toEqual(EMPTY_BOOK);
  });
});

describe('mergeLoops', () => {
  it('reports only the loops that were not in the book', () => {
    expect(mergeLoops([[6], [220, 284]], [[6], [28], [220, 284], FIVE])).toEqual({
      loops: [[6], [28], [220, 284], FIVE],
      added: [28, 12496],
    });
  });
});

describe('kindOf', () => {
  it('names a loop by its length', () => {
    expect([[6], [220, 284], FIVE].map(kindOf)).toEqual(['perfect', 'amicable', 'sociable']);
  });
});
