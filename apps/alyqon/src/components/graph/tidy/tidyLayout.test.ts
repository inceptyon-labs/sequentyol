import { describe, expect, it } from 'vitest';
import { globalCache, iterateAliquot } from '@sequentyol/math';
import { createGraph, mergeSequence } from '../../../core/graph';
import { getNodeRadius } from '../types';
import { buildGroups } from './forest';
import type { Point } from './space';
import { tidyLayout } from './tidyLayout';

type Edge = readonly [number, number];

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function graphOf(starts: number[]) {
  const graph = createGraph();
  for (const n of starts) mergeSequence(graph, iterateAliquot(n, globalCache, 256, { maxValue: 1e12 }), globalCache, { mutable: true });
  const edges: Edge[] = graph.edges.map(({ source, target }) => [source, target]);
  return { ids: [...graph.nodes.keys()], edges };
}

const turn = (a: Point, b: Point, c: Point) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function problems(ids: number[], edges: Edge[], positions: Map<number, Point>) {
  const at = (id: number) => positions.get(id) ?? { x: NaN, y: NaN };
  let overlaps = 0;
  let crossings = 0;
  ids.forEach((a, i) =>
    ids.slice(i + 1).forEach((b) => {
      const distance = Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y);
      if (!(distance > getNodeRadius(a) + getNodeRadius(b))) overlaps++;
    })
  );
  edges.forEach(([a, b], i) =>
    edges.slice(i + 1).forEach(([c, d]) => {
      if (new Set([a, b, c, d]).size < 4) return;
      if (turn(at(a), at(b), at(c)) * turn(at(a), at(b), at(d)) < 0 && turn(at(c), at(d), at(a)) * turn(at(c), at(d), at(b)) < 0) crossings++;
    })
  );
  return { overlaps, crossings };
}

describe('tidyLayout', () => {
  it.each([
    ['one long sequence', [276]],
    ['sequences that join', [276, 306, 396, 138, 150]],
    ['a range', range(1, 300)],
    ['loops', [12496, 14316, 220, 6, 562]],
  ])('separates %s', (_, starts) => {
    const { ids, edges } = graphOf(starts);
    for (const screen of [{ width: 1000, height: 600 }, { width: 290, height: 400 }]) {
      const { positions } = tidyLayout(ids, edges, screen);
      expect(positions.size).toBe(ids.length);
      expect(problems(ids, edges, positions)).toEqual({ overlaps: 0, crossings: 0 });
    }
  });
});

describe('buildGroups', () => {
  it('puts loops and the number most others lead into in the middle', () => {
    const { ids, edges } = graphOf([...range(1, 30), 220]);
    const middles = buildGroups(ids, edges).map((group) => group.map(({ id }) => id).sort((a, b) => a - b));
    expect(middles).toContainEqual([1]);
    expect(middles).toContainEqual([220, 284]);
    expect(middles).toContainEqual([6]);
  });
});
