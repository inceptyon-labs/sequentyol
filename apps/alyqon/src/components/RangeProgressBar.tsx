/**
 * Progress readout for range computation.
 */

import type { RangeProgress } from '../state/types';

export function RangeProgressBar({ progress }: { progress: RangeProgress }) {
  const ratio = progress.total > 0 ? progress.processed / progress.total : 0;
  const percent = Math.floor(ratio * 100);
  const title = progress.restoring ? 'Restoring your graph' : 'Range progress';

  return (
    <div
      className="space-y-1.5 text-sm"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={progress.total}
      aria-valuenow={progress.processed}
      aria-label={title}
    >
      <div className="flex items-center justify-between font-medium tabular-nums">
        <span>{title}</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-theme-hover">
        <div className="h-full bg-theme-primary" style={{ width: `${ratio * 100}%` }} />
      </div>
      <p className="tabular-nums theme-muted">
        {progress.processed.toLocaleString()} of {progress.total.toLocaleString()} done, {progress.included.toLocaleString()} kept
      </p>
    </div>
  );
}
