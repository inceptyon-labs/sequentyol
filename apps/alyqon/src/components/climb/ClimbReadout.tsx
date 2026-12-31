/**
 * Everything about one step: full value, factors and driver.
 */

import { Button } from '@sequentyol/ui';
import { digitCount, type ClimbTerm } from '../../core/climbMath';
import { useActiveStep, useClimbStore } from '../../state/climbStore';
import { formatFactors } from '../../utils/bigFormat';
import { CopyButton } from '../CopyButton';
import { DriverLabel } from './driverText';

export function ClimbReadout() {
  const step = useActiveStep();
  const term = useClimbStore((s) => s.terms[step]);
  const pending = useClimbStore((s) => s.pending);
  const picked = useClimbStore((s) => s.selectedStep !== null);
  const setSelectedStep = useClimbStore((s) => s.setSelectedStep);

  const value = term?.value ?? pending;
  if (value === null) return null;
  const digits = digitCount(value);

  return (
    // The height is fixed so the chart above does not move as numbers grow.
    <section
      aria-label="Selected step"
      className="theme-panel rounded-lg h-52 sm:h-36 flex-shrink-0 overflow-y-auto theme-scrollbar px-3 py-2 text-sm"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-semibold">Step {step.toLocaleString()}</span>
        <span className="theme-muted">
          {digits} {digits === 1 ? 'digit' : 'digits'}
        </span>
        {term && <DriverLabel driver={term.driver} withText />}
        <span className="ml-auto flex gap-2">
          {picked && (
            <Button size="sm" variant="ghost" onClick={() => setSelectedStep(null)}>
              Show newest
            </Button>
          )}
          <CopyButton text={value.toString()} label="Copy number" />
        </span>
      </div>
      <p className="font-mono font-semibold text-base break-words [overflow-wrap:anywhere] mt-1">{value.toLocaleString()}</p>
      <p className="font-mono theme-muted [overflow-wrap:anywhere] mt-1">{factorText(term, value)}</p>
      {term?.probable && <p className="text-xs theme-muted mt-1">Factors above 3.3 × 10²⁴ are probable primes: tested, but not proven.</p>}
    </section>
  );
}

function factorText(term: ClimbTerm | undefined, value: bigint): string {
  if (!term) return 'Not factored yet';
  if (value === 1n) return 'No prime factors';
  if (term.factors.length === 1 && term.factors[0]?.[1] === 1) return term.probable ? 'Probable prime' : 'Prime';
  return `= ${formatFactors(term.factors)}`;
}
