/**
 * Input panel for computing Collatz sequences and trees
 */

import { Panel } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { ForwardControls } from './compute/ForwardControls';
import { TreeControls } from './compute/TreeControls';

export function ComputePanel() {
  const isTree = useCollatzStore((s) => s.view === 'tree');

  return (
    <Panel
      title="Compute"
      description={isTree ? 'Numbers that lead to a target' : 'Sequences from n down to 1'}
      contentClassName="space-y-4"
    >
      {isTree ? <TreeControls /> : <ForwardControls />}
    </Panel>
  );
}
