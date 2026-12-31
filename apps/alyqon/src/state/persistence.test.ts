import { describe, expect, it } from 'vitest';
import { AliquotCache, iterateAliquot } from '@sequentyol/math';
import { createGraph, mergeSequence } from '../core/graph';
import { decodeHeads, encodeHeads } from './headRanges';
import { emptySnapshot, parseSaved, serializeSaved, serializeSnapshot } from './persistence';

describe('head ranges', () => {
  it('stores consecutive runs as pairs and restores them', () => {
    expect(encodeHeads([3, 1, 2, 9, 7])).toEqual([[1, 3], 7, 9]);
    expect(decodeHeads([[1, 3], 7, 9], 100)).toEqual([1, 2, 3, 7, 9]);
  });

  it('drops malformed and out-of-range entries', () => {
    expect(decodeHeads([[5, 2], 'x', [1.5, 2], 200, null, 4], 100)).toEqual([4]);
    expect(decodeHeads('nope', 100)).toEqual([]);
  });
});

describe('saved state', () => {
  it('keeps a 50,000-number range under 200 bytes', () => {
    const heads = Array.from({ length: 50_000 }, (_, i) => i + 1);
    const json = serializeSaved({ heads, selectedSpecialCases: [276], reachabilityFilter: null });
    expect(json.length).toBeLessThan(200);
    expect(parseSaved(json)?.heads).toEqual(heads);
  });

  it('reads graphs saved in the old full format', () => {
    const cache = new AliquotCache();
    const graph = mergeSequence(createGraph(), iterateAliquot(220, cache), cache);
    const old = serializeSnapshot({ ...emptySnapshot(), graph, heads: [220], selectedSpecialCases: [220] });
    expect(parseSaved(old)).toEqual({ heads: [220], selectedSpecialCases: [220], reachabilityFilter: null });
  });

  it('rejects junk', () => {
    expect(parseSaved('{')).toBeNull();
    expect(parseSaved('{"version":9}')).toBeNull();
  });
});
