/**
 * Input panel for computing Collatz sequences and trees
 */

import { useState, useCallback } from 'react';
import { Panel, Button, Input } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';

export function ComputePanel() {
  const [singleValue, setSingleValue] = useState('27');
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('100');
  const [treeValue, setTreeValue] = useState('1');

  const viewMode = useCollatzStore((s) => s.viewMode);
  const treeDepth = useCollatzStore((s) => s.treeDepth);
  const computeSequence = useCollatzStore((s) => s.computeSequence);
  const computeRange = useCollatzStore((s) => s.computeRange);
  const buildTree = useCollatzStore((s) => s.buildTree);
  const setTreeDepth = useCollatzStore((s) => s.setTreeDepth);
  const clearGraph = useCollatzStore((s) => s.clearGraph);
  const clearTree = useCollatzStore((s) => s.clearTree);

  const handleSingleCompute = useCallback(() => {
    const n = parseInt(singleValue, 10);
    if (n > 0) {
      computeSequence(n);
    }
  }, [singleValue, computeSequence]);

  const handleRangeCompute = useCallback(() => {
    const start = parseInt(rangeStart, 10);
    const end = parseInt(rangeEnd, 10);
    if (start > 0 && end > 0) {
      computeRange(start, end);
    }
  }, [rangeStart, rangeEnd, computeRange]);

  const handleBuildTree = useCallback(() => {
    const n = parseInt(treeValue, 10);
    if (n > 0) {
      buildTree(n);
    }
  }, [treeValue, buildTree]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, action: () => void) => {
      if (e.key === 'Enter') {
        action();
      }
    },
    []
  );

  return (
    <Panel title="Compute" className="space-y-4">
      {viewMode === 'forward' ? (
        <>
          {/* Single number input */}
          <div className="space-y-2">
            <label className="text-sm text-[var(--muted)]">Single Number</label>
            <Input
              type="number"
              value={singleValue}
              onChange={(e) => setSingleValue(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, handleSingleCompute)}
              placeholder="27"
              min={1}
              className="w-full"
            />
            <Button onClick={handleSingleCompute} variant="primary" className="w-full">
              Compute
            </Button>
          </div>

          {/* Range input */}
          <div className="space-y-2">
            <label className="text-sm text-[var(--muted)]">Range</label>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                value={rangeStart}
                onChange={(e) => setRangeStart(e.target.value)}
                placeholder="1"
                min={1}
                className="w-24"
              />
              <span className="text-[var(--muted)]">to</span>
              <Input
                type="number"
                value={rangeEnd}
                onChange={(e) => setRangeEnd(e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, handleRangeCompute)}
                placeholder="100"
                min={1}
                className="w-24"
              />
            </div>
            <Button onClick={handleRangeCompute} variant="primary" className="w-full">
              Compute Range
            </Button>
          </div>

          {/* Clear button */}
          <Button onClick={clearGraph} variant="secondary" className="w-full">
            Clear Graph
          </Button>
        </>
      ) : (
        <>
          {/* Tree root input */}
          <div className="space-y-2">
            <label className="text-sm text-[var(--muted)]">Target</label>
            <Input
              type="number"
              value={treeValue}
              onChange={(e) => setTreeValue(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, handleBuildTree)}
              placeholder="1"
              min={1}
              className="w-full"
            />
          </div>

          {/* Tree depth */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm text-[var(--muted)]">Depth</label>
              <span className="text-sm font-medium text-[var(--text)]">{treeDepth}</span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              value={treeDepth}
              onChange={(e) => setTreeDepth(parseInt(e.target.value, 10))}
              className="w-full"
            />
          </div>

          {/* Build button */}
          <Button onClick={handleBuildTree} variant="primary" className="w-full">
            Build Tree
          </Button>

          {/* Clear button */}
          <Button onClick={clearTree} variant="secondary" className="w-full">
            Clear
          </Button>
        </>
      )}

      {/* Quick presets */}
      <div className="pt-2 border-t border-[var(--border)]">
        <label className="text-xs text-[var(--muted)] mb-2 block">Quick start</label>
        <div className="flex flex-wrap gap-1">
          {[27, 97, 871, 6171, 77031, 837799].map((n) => (
            <button
              key={n}
              onClick={() => {
                if (viewMode === 'forward') {
                  setSingleValue(String(n));
                  computeSequence(n);
                } else {
                  setTreeValue(String(n));
                  buildTree(n);
                }
              }}
              className="px-2 py-1 text-xs rounded bg-[var(--hover)] text-[var(--text)] hover:bg-[var(--accent)] hover:text-white transition-colors border border-[var(--border)]"
            >
              {n.toLocaleString()}
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}
