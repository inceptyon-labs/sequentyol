/**
 * Who is where in the race. Also the chart's legend, its table form and the place to change the line-up.
 */

import { useState, type FormEvent } from 'react';
import * as m from 'motion/react-m';
import { Button, Input } from '@sequentyol/ui';
import { MAX_COMPARED } from '../../state/store';
import { cssColor, ordinal, standingsAt, stopReason } from '../../core';
import { parsePositiveInteger } from '../compute/parseInput';
import type { Lane } from './lanes';
import type { Lineup } from './useLineup';

interface StandingsProps {
  readonly lineup: Lineup;
  readonly step: number;
  /** False when the only runner is the selected number, which cannot be taken off */
  readonly canRemove: boolean;
  readonly onAdd: (n: number) => void;
  readonly onRemove: (n: number) => void;
  readonly onClear: () => void;
}

function LaneKey({ lane }: { readonly lane: Lane }) {
  return (
    <svg width="28" height="10" aria-hidden="true" className="flex-shrink-0">
      <line
        x1="0"
        y1="5"
        x2="28"
        y2="5"
        strokeWidth="3"
        strokeDasharray={lane.dash.join(' ')}
        style={{ stroke: cssColor(lane.colorKey) }}
      />
    </svg>
  );
}

export function Standings({ lineup, step, canRemove, onAdd, onRemove, onClear }: StandingsProps) {
  const [draft, setDraft] = useState('');
  const parsed = draft.trim() === '' ? null : parsePositiveInteger(draft);
  const { runners, reference, series } = lineup;
  const rows = standingsAt(runners, step);
  const order = rows.map((row) => row.n).join();
  const stopped = runners.filter((r) => rows.some((row) => row.n === r.startValue && row.status === 'stopped'));
  const laneOf = (n: number) => series.find((s) => s.n === n)?.lane;
  const full = runners.length >= MAX_COMPARED;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!parsed?.ok) return;
    onAdd(parsed.value);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-theme-text tabular-nums">
            <caption className="sr-only">Race standings. The fewest steps to 1 wins.</caption>
            <thead className="text-xs text-theme-muted">
              <tr>
                <th scope="col" className="w-20 py-1 text-left font-medium">Place</th>
                <th scope="col" className="py-1 text-left font-medium">Number</th>
                <th scope="col" className="py-1 text-right font-medium">Step</th>
                <th scope="col" className="py-1 pl-3 text-right font-medium">Value now</th>
                {canRemove && <th scope="col" className="w-10"><span className="sr-only">Remove</span></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const lane = laneOf(row.n);
                return (
                  <m.tr key={row.n} layout="position" layoutDependency={order} className="border-t border-theme-border">
                    <td className={row.place === 1 ? 'font-bold' : row.place === null ? 'text-theme-muted' : ''}>
                      {row.place !== null ? ordinal(row.place) : row.status === 'stopped' ? 'Stopped' : 'Running'}
                    </td>
                    <th scope="row" className="py-1 text-left font-medium">
                      <span className="inline-flex items-center gap-2">
                        {lane && <LaneKey lane={lane} />}
                        {row.n.toLocaleString()}
                      </span>
                    </th>
                    <td className="text-right">{row.step.toLocaleString()}</td>
                    <td className="pl-3 text-right">{row.value.toLocaleString()}</td>
                    {canRemove && (
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => onRemove(row.n)}
                          aria-label={`Take ${row.n.toLocaleString()} out of the race`}
                          className="rounded px-2 py-0.5 text-theme-muted hover:text-theme-text hover:bg-theme-hover"
                        >
                          ×
                        </button>
                      </td>
                    )}
                  </m.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {stopped.map((runner) => (
        <p key={runner.startValue} className="text-xs text-theme-text">{stopReason(runner)}</p>
      ))}

      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        {full ? (
          <p className="text-xs text-theme-muted">The race is full. Up to {MAX_COMPARED} numbers can run.</p>
        ) : (
          <form onSubmit={submit} className="flex items-start gap-2">
            <div className="w-40">
              <Input
                aria-label="Number to add to the race"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Add a number"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                error={parsed && !parsed.ok ? parsed.error : undefined}
                className="!py-1 text-sm"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary" disabled={!parsed?.ok}>
              Add to race
            </Button>
          </form>
        )}
        {reference && (
          <p className="flex flex-wrap items-center gap-2 py-1 text-sm text-theme-muted">
            <LaneKey lane={laneOf(reference.startValue) as Lane} />
            {reference.startValue.toLocaleString()} is selected but not racing
            {!full && (
              <button type="button" onClick={() => onAdd(reference.startValue)} className="underline hover:text-theme-text">
                Add it
              </button>
            )}
          </p>
        )}
        {canRemove && runners.length > 1 && (
          <button type="button" onClick={onClear} className="ml-auto py-1 text-xs text-theme-muted underline hover:text-theme-text">
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
