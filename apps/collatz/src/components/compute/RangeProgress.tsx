/**
 * How far a range has got, with a way to stop it
 */

import { Button } from '@sequentyol/ui';
import { useCollatzStore } from '../../state/store';

export function RangeProgress() {
  const progress = useCollatzStore((s) => s.rangeProgress);
  const isComputing = useCollatzStore((s) => s.isComputing);
  const cancelRange = useCollatzStore((s) => s.cancelRange);
  if (!isComputing || !progress) return null;

  const text = `${progress.done.toLocaleString()} of ${progress.total.toLocaleString()}`;
  return (
    <div className="space-y-2">
      <div
        role="progressbar"
        aria-label="Range progress"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.done}
        aria-valuetext={text}
        className="h-2 w-full overflow-hidden rounded-full bg-theme-hover"
      >
        <div className="h-full bg-theme-primary" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
      </div>
      <div className="flex items-center justify-between text-sm tabular-nums text-theme-muted">
        <span>{text}</span>
        <Button variant="secondary" size="sm" onClick={cancelRange}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
