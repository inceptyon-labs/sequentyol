/**
 * Settings panel for the current view: axis, highlighting, tree limits and the legend
 */

import { useMemo } from 'react';
import { SegmentedControl } from '@sequentyol/ui';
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
import { Switch } from './settings/Switch';
import { Legend } from './settings/Legend';

const HIGHLIGHT_MODES: readonly HighlightMode[] = ['stoppingTime', 'peak', 'none'];
const HIGHLIGHT_OPTIONS = HIGHLIGHT_MODES.map((value) => ({ value, label: HIGHLIGHT_MODE_LABELS[value] }));

export function SettingsPanel() {
  const view = useCollatzStore((s) => s.view);
  const highlightMode = useCollatzStore((s) => s.highlightMode);
  const showRecordHolders = useCollatzStore((s) => s.showRecordHolders);
  const hailstoneScale = useCollatzStore((s) => s.hailstoneScale);
  const treeDepth = useCollatzStore((s) => s.treeDepth);
  const treeParams = useCollatzStore((s) => s.treeParams);
  const maxTreeDepth = useCollatzStore((s) => s.maxTreeDepth);
  const maxTreeNodes = useCollatzStore((s) => s.maxTreeNodes);
  const setHighlightMode = useCollatzStore((s) => s.setHighlightMode);
  const setShowRecordHolders = useCollatzStore((s) => s.setShowRecordHolders);
  const setHailstoneScale = useCollatzStore((s) => s.setHailstoneScale);
  const setMaxTreeDepth = useCollatzStore((s) => s.setMaxTreeDepth);
  const setMaxTreeNodes = useCollatzStore((s) => s.setMaxTreeNodes);

  const isForwardGraph = view === 'graph';
  const legendItems = useMemo(
    () =>
      view === 'tree'
        ? treeLegend(treeDepthBands(treeParams?.depth ?? treeDepth))
        : forwardLegend(highlightMode, showRecordHolders),
    [view, treeParams, treeDepth, highlightMode, showRecordHolders]
  );

  return (
    <section aria-label="Settings" className="space-y-4 p-4">
      {view === 'hailstone' && (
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
          <span className="block text-sm font-medium theme-muted">Color by</span>
          <SegmentedControl label="Color by" options={HIGHLIGHT_OPTIONS} value={highlightMode} onChange={setHighlightMode} />
        </div>
      )}

      {(isForwardGraph || view === 'tree') && <Legend items={legendItems} />}

      {isForwardGraph && (
        <Switch label="Mark record holders" checked={showRecordHolders} onChange={setShowRecordHolders} />
      )}

      {view === 'tree' && (
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <label htmlFor="max-tree-depth" className="font-medium theme-muted">
                Most steps on the slider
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
                Most numbers drawn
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
    </section>
  );
}
