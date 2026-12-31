/**
 * Tree-mode compute controls: target, depth, build, clear, quick start
 */

import { useState, type KeyboardEvent } from 'react';
import { Button, Input } from '@sequentyol/ui';
import { useCollatzStore } from '../../state/store';
import { parsePositiveInteger } from './parseInput';
import { QuickStart } from './QuickStart';

export function TreeControls() {
  const treeRoot = useCollatzStore((s) => s.treeRoot);
  const treeDepth = useCollatzStore((s) => s.treeDepth);
  const maxTreeDepth = useCollatzStore((s) => s.maxTreeDepth);
  const buildTree = useCollatzStore((s) => s.buildTree);
  const setTreeDepth = useCollatzStore((s) => s.setTreeDepth);
  const clearTree = useCollatzStore((s) => s.clearTree);

  const [target, setTarget] = useState(String(treeRoot));
  const parsed = parsePositiveInteger(target);

  const build = () => {
    if (parsed.ok) buildTree(parsed.value);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      build();
    }
  };

  return (
    <>
      <Input
        label="Target"
        inputMode="numeric"
        autoComplete="off"
        value={target}
        onChange={(e) => setTarget(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="1"
        error={parsed.ok ? undefined : parsed.error}
        hint="Shows numbers that reach this target, up to the depth below"
      />

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label htmlFor="tree-depth" className="text-sm font-medium theme-muted">
            Depth
          </label>
          <span className="text-sm font-medium text-theme-text">{treeDepth}</span>
        </div>
        <input
          id="tree-depth"
          type="range"
          min={1}
          max={maxTreeDepth}
          value={treeDepth}
          onChange={(e) => setTreeDepth(Number(e.target.value))}
          aria-label="Tree depth"
          aria-valuetext={`${treeDepth} of ${maxTreeDepth} levels`}
          className="w-full"
        />
        <p className="text-xs text-theme-muted">The tree rebuilds as you drag</p>
      </div>

      <Button type="button" onClick={build} disabled={!parsed.ok} className="w-full">
        Build Tree
      </Button>
      <Button type="button" onClick={clearTree} variant="secondary" className="w-full">
        Clear
      </Button>

      <QuickStart
        hint="Quick start: set the tree target"
        onPick={(n) => {
          setTarget(String(n));
          buildTree(n);
        }}
      />
    </>
  );
}
