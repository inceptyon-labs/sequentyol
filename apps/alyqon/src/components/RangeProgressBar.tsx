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
      className="space-y-1 rounded-lg border theme-border p-3 bg-theme-hover"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={progress.total}
      aria-valuenow={progress.processed}
      aria-label={title}
    >
      <div className="flex items-center justify-between text-xs font-semibold theme-muted uppercase tracking-wide">
        <span>{title}</span>
        <span>{percent}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-theme-border overflow-hidden">
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${ratio * 100}%`,
            background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
          }}
        />
      </div>
      <div className="text-xs theme-muted">
        Processed{' '}
        <span className="font-semibold">
          {progress.processed.toLocaleString()} / {progress.total.toLocaleString()}
        </span>{' '}
        numbers • Matches: <span className="font-semibold">{progress.included.toLocaleString()}</span>
      </div>
    </div>
  );
}
