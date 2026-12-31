/**
 * Race standings: every runner takes one step at a time, so the number with the
 * fewest steps to 1 wins.
 */

import type { CollatzResult } from '@sequentyol/math';

/** `stopped` runners left exact-number range or ran out of steps, so they never reached 1. */
export type RunnerStatus = 'running' | 'finished' | 'stopped';

export interface Standing {
  readonly n: number;
  readonly step: number;
  readonly value: number;
  readonly status: RunnerStatus;
  /** 1 for the winner; runners with equal steps share a place */
  readonly place: number | null;
}

export function raceLength(runners: readonly CollatzResult[]): number {
  return runners.reduce((max, r) => Math.max(max, r.chain.length - 1), 0);
}

/** Finished runners first, in finishing order; everyone else keeps the line-up order. */
export function standingsAt(runners: readonly CollatzResult[], step: number): Standing[] {
  const rows = runners.map((runner): Standing => {
    const last = runner.chain.length - 1;
    const at = Math.min(last, Math.max(0, Math.floor(step)));
    const status = at < last ? 'running' : runner.terminated ? 'finished' : 'stopped';
    const faster = runners.filter((r) => r.terminated && r.chain.length < runner.chain.length).length;
    return {
      n: runner.startValue,
      step: at,
      value: runner.chain[at] as number,
      status,
      place: status === 'finished' ? faster + 1 : null,
    };
  });
  return rows.sort((a, b) => (a.place ?? Infinity) - (b.place ?? Infinity) || 0);
}

export function ordinal(place: number): string {
  return `${place}${['th', 'st', 'nd', 'rd'][place] ?? 'th'}`;
}

export function stopReason({ startValue, truncationReason }: CollatzResult): string {
  const why =
    truncationReason === 'maxIterations'
      ? 'it reached the 10,000-step limit'
      : 'its next value is too big to work out exactly here';
  return `${startValue.toLocaleString()} stopped because ${why}. It has not reached 1.`;
}

/** Result for screen readers once the race is over. */
export function describeFinish(runners: readonly CollatzResult[]): string {
  const results = standingsAt(runners, raceLength(runners)).map(({ n, place, step }) =>
    place === null
      ? `${n.toLocaleString()} stopped after ${step} steps without reaching 1.`
      : `${n.toLocaleString()} came ${ordinal(place)} with ${step} steps.`
  );
  return ['Race over.', ...results].join(' ');
}

/** Gives each runner a lane that it keeps while others join or leave. */
export function assignLanes(previous: ReadonlyMap<number, number>, runners: readonly number[]): Map<number, number> {
  const lanes = new Map<number, number>();
  for (const n of runners) {
    const lane = previous.get(n);
    if (lane !== undefined) lanes.set(n, lane);
  }
  for (const n of runners) {
    if (lanes.has(n)) continue;
    const taken = new Set(lanes.values());
    let lane = 0;
    while (taken.has(lane)) lane++;
    lanes.set(n, lane);
  }
  return lanes;
}
