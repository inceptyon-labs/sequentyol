/**
 * Scale for a path that may cross zero: log on both sides, with zero in between
 */

import type { RulePath } from '../../core';
import { formatTick } from '../hailstone/scales';

export interface PlottedPath {
  readonly values: readonly number[];
  /** Index where the loop first begins */
  readonly loopStart: number | null;
  readonly loopLength: number;
}

const MAX_TICKS = 7;

/** Repeats the loop until it is long enough to see beside the steps that lead into it. */
export function plotPath({ values, cycleStart }: RulePath): PlottedPath {
  if (cycleStart === null) return { values, loopStart: null, loopLength: 0 };
  const loop = values.slice(cycleStart);
  const plotted = [...values];
  const target = values.length + Math.max(loop.length, Math.ceil(values.length * 0.3));
  while (plotted.length < target) plotted.push(...loop);
  plotted.push(loop[0] as number);
  return { values: plotted, loopStart: cycleStart, loopLength: loop.length };
}

export function signedLog(value: number): number {
  return Math.sign(value) * Math.log10(1 + Math.abs(value));
}

/** Zero and powers of ten that cover the values, thinned out when there are many. */
export function signedTicks(min: number, max: number): number[] {
  const powers = (limit: number) =>
    limit < 1 ? [] : Array.from({ length: Math.floor(Math.log10(limit)) + 1 }, (_, k) => 10 ** k);
  const below = powers(-min).map((v) => -v).reverse();
  const above = powers(max);
  const every = Math.ceil((below.length + above.length) / MAX_TICKS);
  const thin = (ticks: readonly number[]) => ticks.filter((v) => Math.round(Math.log10(Math.abs(v))) % every === 0);
  return [...thin(below), ...(min <= 0 && max >= 0 ? [0] : []), ...thin(above)];
}

export function signedTickLabel(value: number): string {
  return value < 0 ? `−${formatTick(-value)}` : formatTick(value);
}
