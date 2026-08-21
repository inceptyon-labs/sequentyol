/**
 * Stat tiles for a sequence
 */

import type { CollatzResult } from '../../core';
import { STEPS_BUCKETS, cssColor } from '../../core';

interface StatProps {
  readonly label: string;
  readonly value: string;
  readonly title?: string;
  readonly dotColor?: string;
}

function Stat({ label, value, title, dotColor }: StatProps) {
  return (
    <div className="bg-theme-hover p-2 rounded" title={title}>
      <div className="text-theme-muted">{label}</div>
      <div className="text-theme-text font-medium flex items-center gap-1.5">
        {value}
        {dotColor && <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }} />}
      </div>
    </div>
  );
}

export function SequenceStats({ result }: { readonly result: CollatzResult }) {
  const bucket = STEPS_BUCKETS.find((b) => result.totalStoppingTime < b.max) ?? STEPS_BUCKETS[STEPS_BUCKETS.length - 1];
  return (
    <dl className="grid grid-cols-2 gap-2 text-sm">
      <Stat
        label="Steps to 1"
        value={result.totalStoppingTime.toLocaleString()}
        title="Total stopping time: number of steps until the sequence reaches 1"
        dotColor={bucket ? cssColor(bucket.colorKey) : undefined}
      />
      <Stat
        label="First drop below n"
        value={result.stoppingTime.toLocaleString()}
        title="Classic stopping time: steps until the first value smaller than the start"
      />
      <Stat label="Peak value" value={result.peak.toLocaleString()} />
      <Stat label="Peak at step" value={result.peakIndex.toLocaleString()} />
    </dl>
  );
}
