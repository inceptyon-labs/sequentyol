import { describe, expect, it } from 'vitest';
import { computeCollatzSequence } from '@sequentyol/math';
import { buildCoralTree } from './coral';
import { layoutCoral } from './coralLayout';

describe('buildCoralTree', () => {
  it('merges shared segments and counts the paths on each', () => {
    // 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 carries the paths from 2, 3, 4 and 5.
    const tree = buildCoralTree(5);
    const traffic = Object.fromEntries([...tree.values].map((v, i) => [v, tree.traffic[i]]));
    expect(traffic).toEqual({ 1: 5, 2: 4, 4: 3, 8: 2, 16: 2, 5: 2, 10: 1, 3: 1 });
  });

  it('holds every value of every path once, each after the one it leads to', () => {
    const tree = buildCoralTree(300);
    const expected = new Set<number>();
    for (let n = 1; n <= 300; n++) for (const v of computeCollatzSequence(n).chain) expected.add(v);
    expect([...tree.values].sort((a, b) => a - b)).toEqual([...expected].sort((a, b) => a - b));
    tree.values.forEach((value, i) => {
      if (i === 0) return;
      const parent = tree.parent[i] ?? -1;
      expect(parent).toBeLessThan(i);
      expect(tree.values[parent]).toBe(computeCollatzSequence(value).chain[1]);
      expect(tree.depth[i]).toBe(computeCollatzSequence(value).totalStoppingTime);
    });
  });
});

describe('layoutCoral', () => {
  it('turns even steps left and odd steps right', () => {
    const tree = buildCoralTree(5);
    const { heading } = layoutCoral(tree, 10, 25);
    const turnAt = (value: number) => {
      const i = tree.values.indexOf(value);
      const degrees = (((heading[i] ?? 0) - (heading[tree.parent[i] ?? 0] ?? 0)) * 180) / Math.PI;
      return Math.round(degrees);
    };
    expect(turnAt(16)).toBe(-10);
    expect(turnAt(5)).toBe(25);
  });
});
