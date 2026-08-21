/**
 * Settings panel for view mode, chart type, highlighting and the legend
 */

import { useMemo } from 'react';
import { Panel } from '@sequentyol/ui';
import { useCollatzStore, type HighlightMode } from '../state/store';
import {
  HIGHLIGHT_MODE_LABELS,
  MAX_TREE_DEPTH,
  MAX_TREE_NODES,
  MIN_TREE_NODES,
  forwardLegend,
  treeDepthBands,
  treeLegend,
} from '../core';
import { SegmentedControl } from './settings/SegmentedControl';
import { Switch } from './settings/Switch';
import { Legend } from './settings/Legend';

const HIGHLIGHT_MODES: readonly HighlightMode[] = ['stoppingTime', 'peak', 'none'];

export function SettingsPanel() {
  const viewMode = useCollatzStore((s) => s.viewMode);
  const chartMode = useCollatzStore((s) => s.chartMode);
  const highlightMode = useCollatzStore((s) => s.highlightMode);
  const showRecordHolders = useCollatzStore((s) => s.showRecordHolders);
  const hailstoneScale = useCollatzStore((s) => s.hailstoneScale);
  const treeDepth = useCollatzStore((s) => s.treeDepth);
  const treeParams = useCollatzStore((s) => s.treeParams);
  const maxTreeDepth = useCollatzStore((s) => s.maxTreeDepth);
  const maxTreeNodes = useCollatzStore((s) => s.maxTreeNodes);
  const setViewMode = useCollatzStore((s) => s.setViewMode);
  const setChartMode = useCollatzStore((s) => s.setChartMode);
  const setHighlightMode = useCollatzStore((s) => s.setHighlightMode);
  const setShowRecordHolders = useCollatzStore((s) => s.setShowRecordHolders);
  const setHailstoneScale = useCollatzStore((s) => s.setHailstoneScale);
  const setMaxTreeDepth = useCollatzStore((s) => s.setMaxTreeDepth);
  const setMaxTreeNodes = useCollatzStore((s) => s.setMaxTreeNodes);

  const isForwardGraph = viewMode === 'forward' && chartMode === 'graph';
  const legendItems = useMemo(
    () =>
      viewMode === 'tree'
        ? treeLegend(treeDepthBands(treeParams?.depth ?? treeDepth))
        : forwardLegend(highlightMode, showRecordHolders),
    [viewMode, treeParams, treeDepth, highlightMode, showRecordHolders]
  );

  return (
    <Panel title="Settings" contentClassName="space-y-4">
      <div className="space-y-2">
        <span className="block text-sm font-medium theme-muted">View mode</span>
        <SegmentedControl
          label="View mode"
          value={viewMode}
          onChange={setViewMode}
          options={[
            { value: 'forward', label: 'Forward' },
            { value: 'tree', label: 'Tree' },
          ]}
        />
        <p className="text-xs text-theme-muted">
          {viewMode === 'forward' ? 'Shows sequences from n down to 1' : 'Shows which numbers lead to n'}
        </p>
      </div>

      {viewMode === 'forward' && (
        <div className="space-y-2">
          <span className="block text-sm font-medium theme-muted">Chart type</span>
          <SegmentedControl
            label="Chart type"
            value={chartMode}
            onChange={setChartMode}
            options={[
              { value: 'graph', label: 'Graph' },
              { value: 'hailstone', label: 'Hailstone' },
            ]}
          />
        </div>
      )}

      {viewMode === 'forward' && chartMode === 'hailstone' && (
        <div className="space-y-2">
          <span className="block text-sm font-medium theme-muted">Value axis</span>
          <SegmentedControl
            label="Value axis scale"
            value={hailstoneScale}
            onChange={setHailstoneScale}
            options={[
              { value: 'log', label: 'Log' },
              { value: 'linear', label: 'Linear' },
            ]}
          />
        </div>
      )}

      {isForwardGraph && (
        <div className="space-y-2">
          <span className="block text-sm font-medium theme-muted">Highlight by</span>
          <div className="flex flex-col gap-1" role="group" aria-label="Highlight by">
            {HIGHLIGHT_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={highlightMode === mode}
                onClick={() => setHighlightMode(mode)}
                className="theme-chip-toggle text-left px-3 py-2 rounded text-sm transition-colors"
              >
                {HIGHLIGHT_MODE_LABELS[mode]}
              </button>
            ))}
          </div>
        </div>
      )}

      {isForwardGraph && (
        <Switch label="Show record holders" checked={showRecordHolders} onChange={setShowRecordHolders} />
      )}

      {viewMode === 'tree' && (
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <label htmlFor="max-tree-depth" className="font-medium theme-muted">
                Max depth
              </label>
              <span className="text-theme-text">{maxTreeDepth}</span>
            </div>
            <input
              id="max-tree-depth"
              type="range"
              min={1}
              max={MAX_TREE_DEPTH}
              value={maxTreeDepth}
              onChange={(e) => setMaxTreeDepth(Number(e.target.value))}
              aria-valuetext={`${maxTreeDepth} levels`}
              className="w-full"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <label htmlFor="max-tree-nodes" className="font-medium theme-muted">
                Node cap
              </label>
              <span className="text-theme-text">{maxTreeNodes.toLocaleString()}</span>
            </div>
            <input
              id="max-tree-nodes"
              type="range"
              min={MIN_TREE_NODES}
              max={MAX_TREE_NODES}
              step={50}
              value={maxTreeNodes}
              onChange={(e) => setMaxTreeNodes(Number(e.target.value))}
              aria-valuetext={`${maxTreeNodes.toLocaleString()} nodes`}
              className="w-full"
            />
          </div>
        </div>
      )}

      {(isForwardGraph || viewMode === 'tree') && <Legend items={legendItems} />}
    </Panel>
  );
}
