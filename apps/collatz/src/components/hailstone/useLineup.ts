/**
 * Who is on the chart: the numbers in the race, or the selected number on its own.
 */

import { useMemo, useRef } from 'react';
import { useCollatzStore } from '../../state/store';
import { assignLanes, ordinal, raceLength, standingsAt, type CollatzResult } from '../../core';
import type { HailstoneSeries } from './draw';
import { REFERENCE_LANE, laneStyle } from './lanes';

export interface Lineup {
  readonly key: string;
  readonly runners: readonly CollatzResult[];
  /** The selected number, when it is on the chart but not in the race */
  readonly reference: CollatzResult | null;
  readonly series: readonly HailstoneSeries[];
  readonly length: number;
}

function resultLabel(runners: readonly CollatzResult[], n: number): string {
  const row = standingsAt(runners, raceLength(runners)).find((standing) => standing.n === n);
  if (!row || row.place === null) return 'stopped';
  return runners.length > 1 ? ordinal(row.place) : `${row.step.toLocaleString()} steps`;
}

export function useLineup(): Lineup {
  const current = useCollatzStore((s) => s.currentSequence);
  const compared = useCollatzStore((s) => s.comparedNumbers);
  const sequences = useCollatzStore((s) => s.sequences);
  const lanes = useRef<ReadonlyMap<number, number>>(new Map());

  const racing = compared.flatMap((n) => sequences.get(n) ?? []);
  const runners = racing.length > 0 ? racing : current ? [current] : [];
  const reference = current && !runners.some((r) => r.startValue === current.startValue) ? current : null;
  const key = runners.map((r) => r.startValue).join(',');
  const chartKey = `${key}|${reference?.startValue ?? ''}`;

  return useMemo(() => {
    lanes.current = assignLanes(lanes.current, runners.map((r) => r.startValue));
    const series = runners.map((r): HailstoneSeries => ({
      n: r.startValue,
      values: r.chain,
      lane: laneStyle(lanes.current.get(r.startValue) ?? 0),
      racing: true,
      result: resultLabel(runners, r.startValue),
    }));
    if (reference) {
      series.unshift({
        n: reference.startValue,
        values: reference.chain,
        lane: REFERENCE_LANE,
        racing: false,
        result: 'not racing',
      });
    }
    return { key, runners, reference, series, length: raceLength(runners) };
    // The chains never change for a given number, so the numbers alone decide when to rebuild.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartKey]);
}
