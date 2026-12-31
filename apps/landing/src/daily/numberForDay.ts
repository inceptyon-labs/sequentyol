/**
 * Picks the number of the day. Everyone with the same calendar date gets the
 * same number, and none comes back until the whole pool has been used.
 */

import { computeCollatzSequence } from '@sequentyol/math';

export const MIN_STEPS = 20;
export const MAX_STEPS = 150;

const LARGEST = 2000;
/** The path must climb to at least this many times the number, so the chart is worth seeing. */
const MIN_CLIMB = 4;
const SEED = 20270101;
const DAY_MS = 86_400_000;

/** Days since 1 January 1970 on the player's own calendar. */
export function dayNumber(date: Date): number {
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);
}

export const stepsOf = (n: number): number => computeCollatzSequence(n).totalStoppingTime;

/** mulberry32: a small seeded generator, so the order is the same in every browser. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function shuffledPool(): number[] {
  const pool: number[] = [];
  for (let n = 10; n <= LARGEST; n++) {
    const { totalStoppingTime, peak } = computeCollatzSequence(n);
    if (totalStoppingTime >= MIN_STEPS && totalStoppingTime <= MAX_STEPS && peak >= MIN_CLIMB * n) pool.push(n);
  }
  const random = seededRandom(SEED);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool;
}

let pool: readonly number[] | undefined;

export function numberForDay(day: number): number {
  pool ??= shuffledPool();
  return pool[((day % pool.length) + pool.length) % pool.length]!;
}
