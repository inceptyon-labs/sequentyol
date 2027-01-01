/**
 * What the charts draw and say about a number's Collatz and aliquot sequences.
 */

import { formatNumber, plural } from './format';
import { AliquotCache, analyzeSequence, computeCollatzSequence, iterateAliquot, type NumberFacts } from '@sequentyol/math';

export interface SequenceView {
  readonly kind: 'collatz' | 'aliquot';
  readonly n: number;
  /** The values to draw. A loop is drawn for more than one lap. */
  readonly values: readonly number[];
  /** Every value once, for the written list */
  readonly chain: readonly number[];
  /** Index of the value to label, or null when a label would mislead */
  readonly peakIndex: number | null;
  readonly ending: 'end' | 'loop' | 'cut';
  readonly headline: string;
  readonly detail: string;
  /** Set when the chart shows only part of the sequence */
  readonly note: string | null;
}

/** Same limits as Alyqon, so both sites report the same ending. */
const MAX_ALIQUOT_VALUE = 1_000_000_000_000;
const MAX_ALIQUOT_STEPS = 1024;
const MIN_LOOP_POINTS = 9;

/**
 * Every start below 1,000 whose aliquot sequence nobody has followed to an end
 * (OEIS A131884). The first five are the known cases; the others join them.
 */
export const UNSOLVED = [276, 552, 564, 660, 966] as const;
export const JOINS_UNSOLVED = [306, 396, 696, 780, 828, 888, 996] as const;

const isUnsolved = (n: number) => [...UNSOLVED, ...JOINS_UNSOLVED].some((start) => start === n);

const cache = new AliquotCache();

export function collatzView({ n, collatzSteps, collatzPeak }: NumberFacts): SequenceView {
  const { chain, peakIndex, terminated } = computeCollatzSequence(n);
  return {
    kind: 'collatz',
    n,
    values: chain,
    chain,
    peakIndex: terminated ? peakIndex : null,
    ending: terminated ? 'end' : 'cut',
    headline: n === 1 ? '1 is already at 1: 0 steps' : `${plural(collatzSteps, 'step')} to reach 1`,
    detail:
      collatzPeak === n
        ? `It never goes above ${formatNumber(n)}.`
        : `The highest number on the way is ${formatNumber(collatzPeak)}.`,
    note: terminated
      ? null
      : `The chart is cut short at step ${formatNumber(chain.length - 1)}, where the numbers get too big to draw.`,
  };
}

/** Continues a loop until its shape is visible: one more lap, or a few points for short loops. */
function drawLoop(chain: readonly number[], cycle: readonly number[]): number[] {
  const length = Math.max(chain.length + cycle.length, MIN_LOOP_POINTS);
  const values = [...chain];
  for (let i = 0; values.length < length; i++) values.push(cycle[i % cycle.length] ?? 0);
  return values;
}

function describeLoop(n: number, cycle: readonly number[], stepsBefore: number): [headline: string, detail: string] {
  const [first = n, second = n] = [...cycle].sort((a, b) => a - b);
  const inside = stepsBefore === 0;
  const after = `after ${plural(stepsBefore, 'step')}`;
  if (cycle.length === 1) {
    const reason = `The smaller divisors of ${formatNumber(first)} add up to ${formatNumber(first)}, so it repeats forever.`;
    return [inside ? `${formatNumber(n)} is a perfect number` : `Reaches the perfect number ${formatNumber(first)} ${after}`, reason];
  }
  if (cycle.length === 2) {
    const pair = `${formatNumber(first)} and ${formatNumber(second)}`;
    const reason = 'The smaller divisors of each add up to the other.';
    return [inside ? `${pair} are amicable` : `Reaches the amicable pair ${pair} ${after}`, reason];
  }
  return [
    inside ? `${formatNumber(n)} is in a loop of ${cycle.length} numbers` : `Reaches a loop of ${cycle.length} numbers ${after}`,
    `The loop goes from ${formatNumber(first)} back to ${formatNumber(first)}, again and again.`,
  ];
}

export function aliquotView(n: number): SequenceView {
  const result = iterateAliquot(n, cache, MAX_ALIQUOT_STEPS, { maxValue: MAX_ALIQUOT_VALUE });
  const { chain, cycle } = result;
  const base = { kind: 'aliquot', n, chain, note: null } as const;

  if (cycle) {
    const [headline, detail] = describeLoop(n, cycle, chain.length - cycle.length);
    return { ...base, values: drawLoop(chain, cycle), peakIndex: null, ending: 'loop', headline, detail };
  }

  const steps = chain.length - 1;
  const peak = Math.max(...chain);
  if (analyzeSequence(result).outcome === 'incomplete') {
    return {
      ...base,
      values: chain,
      peakIndex: null,
      ending: 'cut',
      headline: result.truncated
        ? `Grows past 1 trillion after ${plural(steps, 'step')}`
        : `Still going after ${plural(steps, 'step')}`,
      detail: isUnsolved(n) ? 'Nobody knows how this sequence ends.' : 'The chart stops there, but the sequence goes on.',
    };
  }

  let detail = `The highest number on the way is ${formatNumber(peak)}.`;
  if (n === 1) detail = '1 has no smaller divisors, so the sum is 0.';
  else if (steps === 2) detail = `${formatNumber(n)} is prime, so its only smaller divisor is 1.`;
  else if (peak === n) detail = `It never goes above ${formatNumber(n)}.`;
  return {
    ...base,
    values: chain,
    peakIndex: chain.indexOf(peak),
    ending: 'end',
    headline: `Ends at 0 after ${plural(steps, 'step')}`,
    detail,
  };
}
