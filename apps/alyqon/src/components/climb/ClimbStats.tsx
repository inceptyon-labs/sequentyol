/**
 * Steps, size now, highest point and current driver.
 */

import { useMemo, type ReactNode } from 'react';
import { digitCount, log10Big } from '../../core/climbMath';
import { useClimbStore } from '../../state/climbStore';
import { DriverLabel, EFFECT } from './driverText';

function Tile({ label, children, note }: { label: string; children: ReactNode; note: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-sm theme-muted">{label}</dt>
      <dd className="truncate text-2xl font-semibold leading-tight tabular-nums">{children}</dd>
      <dd className="truncate text-sm theme-muted">{note}</dd>
    </div>
  );
}

const digitsText = (digits: number) => `${digits} ${digits === 1 ? 'digit' : 'digits'}`;

export function ClimbStats() {
  const terms = useClimbStore((s) => s.terms);
  const pending = useClimbStore((s) => s.pending);

  const peak = useMemo(() => {
    let step = 0;
    let height = -1;
    terms.forEach((term, i) => {
      if (term.height > height) [step, height] = [i, term.height];
    });
    if (pending !== null && log10Big(pending) > height) step = terms.length;
    return { step, value: terms[step]?.value ?? pending ?? 0n };
  }, [terms, pending]);

  const last = terms[terms.length - 1];
  const now = pending ?? last?.value ?? 0n;
  const steps = pending === null ? terms.length - 1 : terms.length;
  const driver = last?.driver ?? null;

  return (
    <dl className="order-last lg:order-none grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
      <Tile label="Steps" note="from the start number">
        {steps.toLocaleString()}
      </Tile>
      <Tile label="Now" note={`at step ${steps.toLocaleString()}`}>
        {digitsText(digitCount(now))}
      </Tile>
      <Tile label="Highest" note={`at step ${peak.step.toLocaleString()}`}>
        {digitsText(digitCount(peak.value))}
      </Tile>
      <Tile label="Driver" note={driver ? EFFECT[driver.effect].text : `at step ${Math.max(0, terms.length - 1).toLocaleString()}`}>
        <DriverLabel driver={driver} />
      </Tile>
    </dl>
  );
}
