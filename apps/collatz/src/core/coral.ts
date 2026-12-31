/**
 * Coral: every Collatz path from 1..n merged into one tree that grows out of 1.
 */

import { applyRule, CLASSIC_RULE } from '@sequentyol/math';

export interface CoralShape {
  /** Paths are drawn for 1 up to this number */
  readonly count: number;
  /** Turn for an even step, in degrees */
  readonly even: number;
  /** Turn for an odd step, in degrees, to the other side */
  readonly odd: number;
}

export const DEFAULT_CORAL: CoralShape = { count: 5000, even: 8.5, odd: 16 };
export const CORAL_COUNT = { min: 500, max: 50_000, step: 500 } as const;
export const CORAL_ANGLE = { min: 1, max: 40, step: 0.5 } as const;

export function isValidCoral({ count, even, odd }: CoralShape): boolean {
  // Only values the sliders can show.
  const fits = (v: number, { min, max, step }: { min: number; max: number; step: number }) =>
    v >= min && v <= max && Number.isInteger((v - min) / step);
  return fits(count, CORAL_COUNT) && fits(even, CORAL_ANGLE) && fits(odd, CORAL_ANGLE);
}

export interface CoralTree {
  readonly starts: number;
  /** Every value on any path. Index 0 is 1, and a value always comes after the one it leads to. */
  readonly values: Float64Array;
  /** Index of the next value on the way to 1; -1 for the root */
  readonly parent: Int32Array;
  /** How many starting numbers pass through each value */
  readonly traffic: Uint32Array;
  /** Steps from each value down to 1 */
  readonly depth: Uint16Array;
  /** Steps from each value out to the furthest tip that grows from it */
  readonly reach: Uint16Array;
}

export function buildCoralTree(starts: number): CoralTree {
  const index = new Map<number, number>([[1, 0]]);
  const values = [1];
  const parent = [-1];

  for (let start = 2; start <= starts; start++) {
    const fresh: number[] = [];
    let value = start;
    let joined = index.get(value);
    while (joined === undefined) {
      fresh.push(value);
      value = applyRule(value, CLASSIC_RULE);
      joined = index.get(value);
    }
    for (let i = fresh.length - 1; i >= 0; i--) {
      const added = fresh[i] as number;
      parent.push(joined);
      joined = values.length;
      index.set(added, joined);
      values.push(added);
    }
  }

  const depth = new Uint16Array(values.length);
  for (let i = 1; i < values.length; i++) depth[i] = (depth[parent[i] as number] as number) + 1;

  const traffic = Uint32Array.from(values, (value) => (value <= starts ? 1 : 0));
  const reach = new Uint16Array(values.length);
  for (let i = values.length - 1; i > 0; i--) {
    const next = parent[i] as number;
    traffic[next] = (traffic[next] as number) + (traffic[i] as number);
    reach[next] = Math.max(reach[next] as number, (reach[i] as number) + 1);
  }
  return { starts, values: Float64Array.from(values), parent: Int32Array.from(parent), traffic, depth, reach };
}
