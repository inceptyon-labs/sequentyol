/**
 * Tree-mode compute controls: target, famous targets, depth and clear
 */

import { useState, type FormEvent } from 'react';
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

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (parsed.ok) buildTree(parsed.value);
  };

  return (
    <>
      <form onSubmit={onSubmit} className="flex items-start gap-2">
        <Input
          label="Target"
          inputMode="numeric"
          autoComplete="off"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="1"
          error={parsed.ok ? undefined : parsed.error}
        />
        <Button type="submit" disabled={!parsed.ok} className="mt-6 whitespace-nowrap border">
          Build tree
        </Button>
      </form>

      <QuickStart
        onPick={(n) => {
          setTarget(String(n));
          buildTree(n);
        }}
      />

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-medium">
          <label htmlFor="tree-depth" className="theme-muted">
            Steps away from the target
          </label>
          <span className="tabular-nums text-theme-text">{treeDepth}</span>
        </div>
        <input
          id="tree-depth"
          type="range"
          min={1}
          max={maxTreeDepth}
          value={treeDepth}
          onChange={(e) => setTreeDepth(Number(e.target.value))}
          aria-valuetext={`${treeDepth} of ${maxTreeDepth} levels`}
          className="w-full"
        />
      </div>

      <Button variant="ghost" size="sm" onClick={clearTree} className="-ml-2.5 !mt-2 text-theme-muted">
        Clear tree
      </Button>
    </>
  );
}
