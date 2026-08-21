/**
 * Panel showing details of the current Collatz sequence
 */

import { useMemo } from 'react';
import { Panel, Badge } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { getRecordInfo, type CollatzResult } from '../core';
import { JumpToNumber } from './sequence/JumpToNumber';
import { SequenceStats } from './sequence/SequenceStats';
import { SequenceChain } from './sequence/SequenceChain';
import { CompareChips } from './sequence/CompareChips';

function truncationMessage(result: CollatzResult): string {
  return result.truncationReason === 'overflow'
    ? 'Sequence truncated: a value left the safe-integer range (above 2^53). Stats cover only the computed prefix.'
    : 'Sequence truncated at the 10,000-step limit. Stats cover only the computed prefix.';
}

function argMax(values: readonly number[]): number {
  let best = 0;
  values.forEach((v, i) => {
    if ((values[best] ?? -Infinity) < v) best = i;
  });
  return best;
}

export function SequencePanel() {
  const currentSequence = useCollatzStore((s) => s.currentSequence);
  const viewMode = useCollatzStore((s) => s.viewMode);
  const treePath = useCollatzStore((s) => s.treePath);
  const treeRoot = useCollatzStore((s) => s.treeRoot);

  const recordInfo = useMemo(
    () => (currentSequence ? getRecordInfo(currentSequence.startValue) : null),
    [currentSequence]
  );

  const announcement = currentSequence
    ? `Selected ${currentSequence.startValue.toLocaleString()}: ${currentSequence.totalStoppingTime} steps to 1, peak ${currentSequence.peak.toLocaleString()}`
    : '';

  return (
    <Panel title="Sequence" contentClassName="space-y-3">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <JumpToNumber />

      {!currentSequence ? (
        <p className="text-theme-muted text-sm">
          Nothing selected yet. Click a node in the graph, pick a record holder, or jump to a number above.
        </p>
      ) : (
        <>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xl font-bold text-theme-text">{currentSequence.startValue.toLocaleString()}</span>
            {recordInfo?.isStoppingTimeRecord && (
              <Badge variant="record-holder">Steps record #{recordInfo.stoppingTimeRank}</Badge>
            )}
            {recordInfo?.isPeakRecord && <Badge variant="high-peak">Peak record #{recordInfo.peakRank}</Badge>}
          </div>

          {currentSequence.truncated && (
            <div role="status" className="theme-notice-warning rounded-md px-3 py-2 text-sm">
              {truncationMessage(currentSequence)}
            </div>
          )}

          <SequenceStats result={currentSequence} />

          {viewMode === 'tree' && treePath && treePath.length > 1 && (
            <SequenceChain
              heading={`Path to root ${treeRoot.toLocaleString()} (${treePath.length - 1} steps)`}
              values={treePath}
              peakIndex={argMax(treePath)}
            />
          )}

          <SequenceChain
            heading={`Full sequence (${currentSequence.chain.length.toLocaleString()} numbers)`}
            values={currentSequence.chain}
            peakIndex={currentSequence.peakIndex}
          />

          {viewMode === 'forward' && <CompareChips current={currentSequence.startValue} />}
        </>
      )}
    </Panel>
  );
}
