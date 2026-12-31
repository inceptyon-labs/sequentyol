/**
 * A block of table rows. Blocks are memoized so a new batch of terms only
 * renders the last one.
 */

import { memo } from 'react';
import { digitCount, type ClimbTerm } from '../../core/climbMath';
import { formatFactors } from '../../utils/bigFormat';
import { DriverLabel } from './driverText';

interface TermRowsProps {
  firstStep: number;
  terms: readonly ClimbTerm[];
  /** Selected step, when it is in this block */
  selected: number | null;
  onSelect: (step: number) => void;
}

export const TermRows = memo(
  function TermRows({ firstStep, terms, selected, onSelect }: TermRowsProps) {
    return (
      <tbody>
        {terms.map((term, i) => {
          const step = firstStep + i;
          return (
            <tr
              key={step}
              data-step={step}
              onClick={() => onSelect(step)}
              aria-selected={step === selected}
              className={`cursor-pointer border-t theme-border align-top hover:bg-theme-hover ${step === selected ? 'bg-theme-hover' : ''}`}
            >
              <td className="py-1.5 pl-3">
                <button type="button" className="font-mono theme-primary underline-offset-2 hover:underline" aria-label={`Show step ${step}`}>
                  {step}
                </button>
              </td>
              <td className="py-1.5 px-2 font-mono">
                <div className="truncate">{term.value.toLocaleString()}</div>
                <div className="truncate theme-muted">{formatFactors(term.factors) || '1'}</div>
              </td>
              <td className="py-1.5 px-1 text-right tabular-nums">{digitCount(term.value)}</td>
              <td className="py-1.5 pl-2 pr-3">
                <DriverLabel driver={term.driver} />
              </td>
            </tr>
          );
        })}
      </tbody>
    );
  },
  (a, b) => a.terms.length === b.terms.length && a.terms[0] === b.terms[0] && a.selected === b.selected
);
