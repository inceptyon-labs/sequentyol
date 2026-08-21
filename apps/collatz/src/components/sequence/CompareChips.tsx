/**
 * Add / remove sequences overlaid on the hailstone chart
 */

import { Button } from '@sequentyol/ui';
import { useCollatzStore, MAX_COMPARED } from '../../state/store';

export function CompareChips({ current }: { readonly current: number }) {
  const comparedNumbers = useCollatzStore((s) => s.comparedNumbers);
  const chartMode = useCollatzStore((s) => s.chartMode);
  const addCompare = useCollatzStore((s) => s.addCompare);
  const removeCompare = useCollatzStore((s) => s.removeCompare);
  const clearCompare = useCollatzStore((s) => s.clearCompare);
  const setChartMode = useCollatzStore((s) => s.setChartMode);

  const alreadyAdded = comparedNumbers.includes(current);
  const full = comparedNumbers.length >= MAX_COMPARED;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-theme-muted">Compare on hailstone chart</span>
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
        {chartMode !== 'hailstone' && comparedNumbers.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setChartMode('hailstone')}>
            Show chart
          </Button>
        )}
      </div>
      {comparedNumbers.length > 0 && (
        <ul className="flex flex-wrap gap-1" aria-label="Compared numbers">
          {comparedNumbers.map((n) => (
            <li key={n} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs theme-chip">
              {n.toLocaleString()}
              <button
                type="button"
                onClick={() => removeCompare(n)}
                aria-label={`Remove ${n.toLocaleString()} from comparison`}
                className="rounded-full px-1 hover:text-theme-accent"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {full && <p className="text-xs text-theme-muted">Up to {MAX_COMPARED} sequences can be compared</p>}
    </div>
  );
}
