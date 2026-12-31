/**
 * Opens the two drawers on narrow screens and keeps the current result in sight
 */

import { useCollatzStore } from '../state/store';

interface DrawerBarProps {
  readonly open: 'left' | 'right' | null;
  readonly onOpen: (side: 'left' | 'right') => void;
}

export function DrawerBar({ open, onOpen }: DrawerBarProps) {
  const sequence = useCollatzStore((s) => s.currentSequence);
  return (
    <div className="flex gap-2 border-t border-theme-border bg-theme-panel p-2">
      <button
        type="button"
        aria-expanded={open === 'left'}
        onClick={() => onOpen('left')}
        className="theme-button-secondary rounded-lg px-4 text-sm font-medium"
      >
        Controls
      </button>
      <button
        type="button"
        aria-expanded={open === 'right'}
        aria-label={sequence ? `Details of ${sequence.startValue.toLocaleString()}` : 'Details'}
        onClick={() => onOpen('right')}
        className="theme-button-secondary flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-4 text-left"
      >
        {sequence ? (
          <>
            <span className="font-display text-lg font-bold tabular-nums">{sequence.startValue.toLocaleString()}</span>
            <span className="min-w-0 truncate text-sm theme-muted">
              {sequence.totalStoppingTime.toLocaleString()} steps, peak {sequence.peak.toLocaleString()}
            </span>
          </>
        ) : (
          <span className="text-sm font-medium">Details</span>
        )}
      </button>
    </div>
  );
}
