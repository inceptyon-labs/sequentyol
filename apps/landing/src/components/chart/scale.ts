/**
 * Geometry of a sequence chart. The vertical axis is logarithmic, because one
 * sequence can run from 1 to a trillion.
 */

import { formatCompact, formatNumber } from '../../lib/format';

export interface Tick {
  readonly y: number;
  readonly label: string;
}

export interface Axes {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly x: (index: number) => number;
  readonly y: (value: number) => number;
  readonly ticks: readonly Tick[];
}

export interface ChartLayout extends Axes {
  readonly line: string;
}

const TOP = 20;
const BOTTOM = 20;
const RIGHT = 12;
const MAX_TICKS = 4;
const CHARACTER_WIDTH = 6.4;

/** log10(v + 1), so that 0 has a place on the axis. */
const logPosition = (value: number) => Math.log10(value + 1);

/** Powers of ten inside the range, or the two ends when the range is too narrow. */
function tickValues(low: number, high: number): number[] {
  const powers: number[] = [];
  for (let power = 1; power <= high; power *= 10) if (power >= low) powers.push(power);
  if (powers.length < 2) return low === high ? [low] : [low, high];
  const every = Math.ceil(powers.length / MAX_TICKS);
  return powers.filter((_, i) => i % every === 0);
}

interface AxesOptions {
  readonly low: number;
  readonly high: number;
  /** Index of the last value */
  readonly last: number;
  readonly width: number;
  readonly height: number;
}

export function makeAxes({ low, high, last, width, height }: AxesOptions): Axes {
  const ticks = tickValues(low, high);
  const compact = high >= 10_000;
  const labels = ticks.map((value) => (compact ? formatCompact(value) : formatNumber(value)));

  const left = Math.ceil(Math.max(...labels.map((label) => label.length)) * CHARACTER_WIDTH) + 10;
  const right = width - RIGHT;
  const bottom = height - BOTTOM;
  const from = logPosition(low);
  const span = logPosition(high) - from;

  const x = (index: number) => left + (index / Math.max(last, 1)) * (right - left);
  const y = (value: number) =>
    span === 0 ? (TOP + bottom) / 2 : bottom - ((logPosition(value) - from) / span) * (bottom - TOP);

  return { left, right, bottom, x, y, ticks: ticks.map((value, i) => ({ y: y(value), label: labels[i] ?? '' })) };
}

export function linePath(values: readonly number[], { x, y }: Pick<Axes, 'x' | 'y'>): string {
  return values.map((value, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join('');
}

export function layoutChart(values: readonly number[], width: number, height: number): ChartLayout {
  const axes = makeAxes({ low: Math.min(...values), high: Math.max(...values), last: values.length - 1, width, height });
  return { ...axes, line: linePath(values, axes) };
}
