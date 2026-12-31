/**
 * Pick numbers for the race from the graph; the hailstone view has its own list
 */

import { Button } from '@sequentyol/ui';
import { useCollatzStore, MAX_COMPARED } from '../../state/store';

export function CompareChips({ current }: { readonly current: number }) {
  const comparedNumbers = useCollatzStore((s) => s.comparedNumbers);
  const addCompare = useCollatzStore((s) => s.addCompare);
  const removeCompare = useCollatzStore((s) => s.removeCompare);
  const clearCompare = useCollatzStore((s) => s.clearCompare);
  const setView = useCollatzStore((s) => s.setView);

  const alreadyAdded = comparedNumbers.includes(current);
  const full = comparedNumbers.length >= MAX_COMPARED;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-theme-muted">Race on the hailstone chart</span>
        {comparedNumbers.length > 0 && (
          <button type="button" onClick={clearCompare} className="text-xs text-theme-muted hover:text-theme-text underline">
            Clear all
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-1 items-center">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={alreadyAdded || full}
          onClick={() => addCompare(current)}
        >
          {alreadyAdded ? 'Added' : `Add ${current.toLocaleString()}`}
        </Button>
        {comparedNumbers.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setView('hailstone')}>
            Show race
          </Button>
        )}
      </div>
      {comparedNumbers.length > 0 && (
        <ul className="flex flex-wrap gap-1" aria-label="Numbers in the race">
          {comparedNumbers.map((n) => (
            <li key={n} className="inline-flex items-center gap-1 rounded-md py-0.5 pl-2 pr-1 text-sm tabular-nums theme-chip">
              {n.toLocaleString()}
              <button
                type="button"
                onClick={() => removeCompare(n)}
                aria-label={`Remove ${n.toLocaleString()} from the race`}
                className="rounded-full px-1 hover:bg-theme-hover"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {full && <p className="text-xs text-theme-muted">Up to {MAX_COMPARED} numbers can race</p>}
    </div>
  );
}
