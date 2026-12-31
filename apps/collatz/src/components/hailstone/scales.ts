/**
 * Axis scales and "nice" tick generation for the hailstone chart
 */

import type { HailstoneScale } from '../../state/types';

/** The right side leaves room for the sidebar tab */
export const PADDING = { top: 44, right: 32, bottom: 48, left: 64 } as const;

/** Round a rough step up to 1, 2 or 5 times a power of ten. */
export function niceStep(rough: number): number {
  if (!(rough > 0)) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / magnitude;
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return Math.max(1, factor * magnitude);
}

/** Ticks 0, step, 2·step, ... up to and including the first multiple >= max. */
export function linearTicks(max: number, target: number = 6): number[] {
  const step = niceStep(max / target);
  const top = Math.max(step, Math.ceil(max / step) * step);
  const ticks: number[] = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  return ticks;
}

/** Ticks at 1, 2, 5 × 10^k up to max, thinned to whole decades when crowded. */
export function logTicks(max: number, maxCount: number = 9): number[] {
  const top = Math.max(max, 10);
  const decades = Math.ceil(Math.log10(top));
  let ticks: number[] = [];
  for (let k = 0; k <= decades; k++) {
    for (const m of [1, 2, 5]) {
      const v = m * 10 ** k;
      if (v <= top) ticks.push(v);
    }
  }
  if (ticks.length > maxCount) ticks = ticks.filter((v) => Number.isInteger(Math.log10(v)));
  if (ticks.length > maxCount) ticks = ticks.filter((_, i) => i % 2 === 0);
  return ticks;
}

export function formatTick(v: number): string {
  const trim = (x: number): string => String(Number(x.toFixed(2)));
  if (v >= 1e12) return `${trim(v / 1e12)}T`;
  if (v >= 1e9) return `${trim(v / 1e9)}B`;
  if (v >= 1e6) return `${trim(v / 1e6)}M`;
  if (v >= 1e3) return `${trim(v / 1e3)}K`;
  return String(v);
}

export interface ChartScales {
  readonly x: (index: number) => number;
  readonly y: (value: number) => number;
  readonly indexAt: (px: number) => number;
  readonly yTicks: readonly number[];
  readonly xTicks: readonly number[];
  readonly chartWidth: number;
  readonly chartHeight: number;
}

export function makeScales(
  width: number,
  height: number,
  maxIndex: number,
  maxValue: number,
  scale: HailstoneScale
): ChartScales {
  const chartWidth = Math.max(1, width - PADDING.left - PADDING.right);
  const chartHeight = Math.max(1, height - PADDING.top - PADDING.bottom);

  const x = (index: number): number =>
    PADDING.left + (maxIndex === 0 ? 0.5 : index / maxIndex) * chartWidth;

  const indexAt = (px: number): number => {
    const ratio = (px - PADDING.left) / chartWidth;
    return Math.min(maxIndex, Math.max(0, Math.round(ratio * maxIndex)));
  };

  let y: (value: number) => number;
  let yTicks: number[];
  if (scale === 'log') {
    yTicks = logTicks(maxValue);
    const topLog = Math.log10(Math.max(maxValue, 10));
    y = (value) => PADDING.top + chartHeight - (Math.log10(Math.max(value, 1)) / topLog) * chartHeight;
  } else {
    yTicks = linearTicks(maxValue);
    const top = yTicks[yTicks.length - 1] ?? Math.max(maxValue, 1);
    y = (value) => PADDING.top + chartHeight - (value / top) * chartHeight;
  }

  const xTicks = linearTicks(maxIndex, 8).filter((t) => t <= maxIndex);

  return { x, y, indexAt, yTicks, xTicks, chartWidth, chartHeight };
}
