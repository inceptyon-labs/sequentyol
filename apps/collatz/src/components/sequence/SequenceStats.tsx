/**
 * The two figures that describe a path, and where they happen
 */

import type { CollatzResult } from '../../core';
import { STEPS_BUCKETS, cssColor } from '../../core';

interface StatProps {
  readonly label: string;
  readonly value: number;
  readonly dotColor?: string;
}

function Stat({ label, value, dotColor }: StatProps) {
  return (
    <div className="flex min-w-0 flex-col-reverse">
      <dt className="text-sm text-theme-muted">{label}</dt>
      <dd className="flex items-center gap-2 text-2xl font-semibold leading-tight tabular-nums text-theme-text">
        {value.toLocaleString()}
        {dotColor && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: dotColor }} />}
      </dd>
    </div>
  );
}

export function SequenceStats({ result }: { readonly result: CollatzResult }) {
  const { totalStoppingTime, stoppingTime, peak, peakIndex } = result;
  const bucket = STEPS_BUCKETS.find((b) => totalStoppingTime < b.max) ?? STEPS_BUCKETS[STEPS_BUCKETS.length - 1];
  return (
    <>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        <Stat label="steps to 1" value={totalStoppingTime} dotColor={bucket ? cssColor(bucket.colorKey) : undefined} />
        <Stat label="highest value" value={peak} />
      </dl>
      <p className="text-sm text-theme-muted">
        {peakIndex === 0 ? 'Never goes higher than its start.' : `Gets that high at step ${peakIndex.toLocaleString()}.`}
        {stoppingTime > 0 && ` First below its start at step ${stoppingTime.toLocaleString()}.`}
      </p>
    </>
  );
}
