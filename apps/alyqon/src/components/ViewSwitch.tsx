/**
 * Switches between the graph, the climb and the friends collection.
 */

import { useClimbStore } from '../state/climbStore';
import type { View } from '../state/links';
import { useStore } from '../state/store';

const VIEWS: ReadonlyArray<{ value: View; label: string }> = [
  { value: 'graph', label: 'Graph' },
  { value: 'climb', label: 'Climb' },
  { value: 'friends', label: 'Friends' },
];

export function ViewSwitch({ className = '' }: { className?: string }) {
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const climbing = useClimbStore((s) => s.status === 'running');

  return (
    <nav aria-label="Views" className={`flex rounded-lg p-0.5 theme-segmented ${className}`}>
      {VIEWS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => setView(value)}
          aria-current={view === value ? 'page' : undefined}
          className={`relative flex-1 px-4 py-1 rounded-md text-sm font-semibold transition-colors ${
            view === value ? 'theme-segmented-selected' : 'theme-segmented-option'
          }`}
        >
          {label}
          {value === 'climb' && climbing && (
            <>
              <span className="absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full bg-theme-primary" aria-hidden="true" />
              <span className="sr-only"> (running)</span>
            </>
          )}
        </button>
      ))}
    </nav>
  );
}
