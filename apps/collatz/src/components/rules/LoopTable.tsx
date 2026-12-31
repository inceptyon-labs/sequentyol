/**
 * Where the scanned numbers end up: each loop, then the ones that never settled
 */

import { useState } from 'react';
import type { RuleScan } from '../../core';
import { formatLoop, formatNumber, formatShare } from './format';

interface LoopTableProps {
  readonly scan: RuleScan;
  /** Start of the path on the chart */
  readonly start: number | null;
  /** Set while the rows still belong to the previous rule */
  readonly disabled: boolean;
  readonly onPick: (start: number) => void;
}

const FIRST_LOOPS = 8;

function Share({ count, total }: { readonly count: number; readonly total: number }) {
  return (
    <td className="w-28 py-2 pl-3 align-top sm:w-40">
      <div className="text-right tabular-nums">{formatShare(count, total)}</div>
      <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-theme-hover">
        <div className="h-full min-w-[2px] rounded-full bg-theme-primary" style={{ width: `${(count / total) * 100}%` }} />
      </div>
    </td>
  );
}

export function LoopTable({ scan, start, disabled, onPick }: LoopTableProps) {
  const [showAll, setShowAll] = useState(false);
  const { cycles, escaped, firstEscaped, unresolved, scanned } = scan;
  const shown = showAll ? cycles : cycles.slice(0, FIRST_LOOPS);
  const pickClass = 'rounded text-left underline-offset-4 hover:underline aria-pressed:font-semibold';

  return (
    <div className="space-y-3">
      <table className="w-full text-sm text-theme-text">
        <caption className="sr-only">
          Where the starting numbers 1 to {scanned.toLocaleString()} end up. Pick a row to draw its path.
        </caption>
        <thead className="text-xs text-theme-muted">
          <tr>
            <th scope="col" className="py-1 text-left font-medium">Loop</th>
            <th scope="col" className="py-1 pl-3 text-right font-medium">Length</th>
            <th scope="col" className="py-1 pl-3 text-right font-medium">Share of starts</th>
          </tr>
        </thead>
        <tbody>
          {shown.map(({ members, basin }) => {
            const first = members[0] ?? 0;
            return (
              <tr key={first} className="border-t border-theme-border">
                <th scope="row" className="py-2 text-left align-top font-normal">
                  <button type="button" disabled={disabled} aria-pressed={start === first} onClick={() => onPick(first)} className={pickClass}>
                    {formatLoop(members)}
                  </button>
                </th>
                <td className="py-2 pl-3 text-right align-top tabular-nums">{members.length.toLocaleString()}</td>
                <Share count={basin} total={scanned} />
              </tr>
            );
          })}
          {firstEscaped !== null && (
            <tr className="border-t border-theme-border">
              <th scope="row" className="py-2 text-left align-top font-normal">
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={start === firstEscaped}
                  onClick={() => onPick(firstEscaped)}
                  className={pickClass}
                >
                  Passed the exact-number limit
                </button>
              </th>
              <td className="py-2 pl-3 text-right align-top">–</td>
              <Share count={escaped} total={scanned} />
            </tr>
          )}
          {unresolved > 0 && (
            <tr className="border-t border-theme-border">
              <th scope="row" className="py-2 text-left align-top font-normal">Still going after 10,000 steps</th>
              <td className="py-2 pl-3 text-right align-top">–</td>
              <Share count={unresolved} total={scanned} />
            </tr>
          )}
        </tbody>
      </table>

      {cycles.length > FIRST_LOOPS && (
        <button type="button" onClick={() => setShowAll(!showAll)} className="text-sm text-theme-muted underline hover:text-theme-text">
          {showAll ? 'Show fewer loops' : `Show all ${cycles.length.toLocaleString()} loops`}
        </button>
      )}

      {firstEscaped !== null && (
        <p className="theme-notice rounded-md px-3 py-2 text-sm">
          {escaped.toLocaleString()} starting {escaped === 1 ? 'number' : 'numbers'} passed the exact-number limit,{' '}
          {Number.MAX_SAFE_INTEGER.toLocaleString()}. This page cannot follow them any further, so they may still reach a
          loop. The first is {formatNumber(firstEscaped)}.
        </p>
      )}
    </div>
  );
}
