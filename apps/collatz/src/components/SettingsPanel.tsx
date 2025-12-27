/**
 * Settings panel for view mode and highlight options
 */

import { Panel, Button } from '@sequentyol/ui';
import { useCollatzStore, type HighlightMode } from '../state/store';

export function SettingsPanel() {
  const viewMode = useCollatzStore((s) => s.viewMode);
  const chartMode = useCollatzStore((s) => s.chartMode);
  const highlightMode = useCollatzStore((s) => s.highlightMode);
  const showRecordHolders = useCollatzStore((s) => s.showRecordHolders);
  const setViewMode = useCollatzStore((s) => s.setViewMode);
  const setChartMode = useCollatzStore((s) => s.setChartMode);
  const setHighlightMode = useCollatzStore((s) => s.setHighlightMode);
  const setShowRecordHolders = useCollatzStore((s) => s.setShowRecordHolders);

  return (
    <Panel title="Settings" className="space-y-4">
      {/* View mode toggle */}
      <div className="space-y-2">
        <label className="text-sm text-[var(--muted)]">View Mode</label>
        <div className="flex gap-2">
          <Button
            onClick={() => setViewMode('forward')}
            variant={viewMode === 'forward' ? 'primary' : 'secondary'}
            className="flex-1"
          >
            Forward
          </Button>
          <Button
            onClick={() => setViewMode('tree')}
            variant={viewMode === 'tree' ? 'primary' : 'secondary'}
            className="flex-1"
          >
            Tree
          </Button>
        </div>
        <p className="text-xs text-[var(--muted)]">
          {viewMode === 'forward'
            ? 'Shows sequences from N → 1'
            : 'Shows which numbers lead to N'}
        </p>
      </div>

      {/* Chart mode toggle (only for forward view) */}
      {viewMode === 'forward' && (
        <div className="space-y-2">
          <label className="text-sm text-[var(--muted)]">Chart Type</label>
          <div className="flex gap-2">
            <Button
              onClick={() => setChartMode('graph')}
              variant={chartMode === 'graph' ? 'primary' : 'secondary'}
              className="flex-1"
            >
              Graph
            </Button>
            <Button
              onClick={() => setChartMode('hailstone')}
              variant={chartMode === 'hailstone' ? 'primary' : 'secondary'}
              className="flex-1"
            >
              Hailstone
            </Button>
          </div>
        </div>
      )}

      {/* Highlight mode (only for forward view with graph) */}
      {viewMode === 'forward' && chartMode === 'graph' && (
        <div className="space-y-2">
          <label className="text-sm text-[var(--muted)]">Highlight By</label>
          <div className="flex flex-col gap-1">
            {(['stoppingTime', 'peak', 'none'] as HighlightMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setHighlightMode(mode)}
                className={`text-left px-3 py-2 rounded text-sm transition-colors border ${
                  highlightMode === mode
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--hover)] text-[var(--text)] border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                {mode === 'stoppingTime'
                  ? 'Stopping Time'
                  : mode === 'peak'
                  ? 'Peak Value'
                  : 'None'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Show record holders toggle */}
      {viewMode === 'forward' && chartMode === 'graph' && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--text)]">Show Record Holders</span>
          <button
            onClick={() => setShowRecordHolders(!showRecordHolders)}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              showRecordHolders ? 'bg-[var(--accent)]' : 'bg-[var(--muted)]'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                showRecordHolders ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      )}

      {/* Legend */}
      {(chartMode === 'graph' || viewMode === 'tree') && (
        <div className="space-y-2">
          <label className="text-sm text-[var(--muted)]">Legend</label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[var(--cycle)]" />
              <span className="text-[var(--text)]">Cycle (1,2,4)</span>
            </div>
            {viewMode === 'forward' && chartMode === 'graph' && (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--muted)]" />
                  <span className="text-[var(--text)]">Quick (&lt;10)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--primary)]" />
                  <span className="text-[var(--text)]">Normal</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--accent)]" />
                  <span className="text-[var(--text)]">Long</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--aspiring)]" />
                  <span className="text-[var(--text)]">Very Long</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--perfect)]" />
                  <span className="text-[var(--text)]">Record</span>
                </div>
              </>
            )}
            {viewMode === 'tree' && (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--accent)]" />
                  <span className="text-[var(--text)]">Root</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--primary)]" />
                  <span className="text-[var(--text)]">Shallow</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[var(--muted)]" />
                  <span className="text-[var(--text)]">Deep</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
}
