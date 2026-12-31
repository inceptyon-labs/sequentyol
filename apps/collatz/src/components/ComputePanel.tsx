/**
 * Where a number goes in: one number, a range, or the target of a tree
 */

import { useCollatzStore } from '../state/store';
import { ForwardControls } from './compute/ForwardControls';
import { TreeControls } from './compute/TreeControls';

export function ComputePanel() {
  const isTree = useCollatzStore((s) => s.view === 'tree');
  return <section className="space-y-4 border-b border-theme-border p-4">{isTree ? <TreeControls /> : <ForwardControls />}</section>;
}
