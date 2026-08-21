/**
 * Input panel for computing Collatz sequences and trees
 */

import { Panel } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { ForwardControls } from './compute/ForwardControls';
import { TreeControls } from './compute/TreeControls';

export function ComputePanel() {
  const viewMode = useCollatzStore((s) => s.viewMode);

  return (
    <Panel
      title="Compute"
      description={viewMode === 'forward' ? 'Sequences from n down to 1' : 'Numbers that lead to a target'}
      contentClassName="space-y-4"
    >
      {viewMode === 'forward' ? <ForwardControls /> : <TreeControls />}
    </Panel>
  );
}
