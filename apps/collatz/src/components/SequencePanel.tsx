/**
 * Panel showing details of the current Collatz sequence
 */

import { useMemo } from 'react';
import { Panel, Badge } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { getStoppingTimeClass, getRecordInfo } from '../core';

export function SequencePanel() {
  const currentSequence = useCollatzStore((s) => s.currentSequence);
  const selectedNode = useCollatzStore((s) => s.selectedNode);

  const recordInfo = useMemo(() => {
    if (!selectedNode) return null;
    return getRecordInfo(selectedNode);
  }, [selectedNode]);

  if (!currentSequence) {
    return (
      <Panel title="Sequence" className="space-y-2">
        <p className="text-[var(--muted)] text-sm">
          Click a node or compute a number to see its sequence
        </p>
      </Panel>
    );
  }

  const {
    startValue,
    chain,
    stoppingTime,
    totalStoppingTime,
    peak,
    peakIndex,
    terminated,
  } = currentSequence;

  const stoppingClass = getStoppingTimeClass(totalStoppingTime);

  return (
    <Panel title="Sequence" className="space-y-3">
      {/* Header with value and badges */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xl font-bold text-[var(--text)]">{startValue}</span>
        {recordInfo?.isStoppingTimeRecord && (
          <Badge variant="accent">Time Record #{recordInfo.stoppingTimeRank}</Badge>
        )}
        {recordInfo?.isPeakRecord && (
          <Badge variant="primary">Peak Record #{recordInfo.peakRank}</Badge>
        )}
        {!terminated && <Badge variant="warning">Truncated</Badge>}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-[var(--panel-bg)] p-2 rounded">
          <div className="text-[var(--muted)]">Stopping Time</div>
          <div className="text-[var(--text)] font-medium">{stoppingTime}</div>
        </div>
        <div className="bg-[var(--panel-bg)] p-2 rounded">
          <div className="text-[var(--muted)]">Total Steps</div>
          <div className="text-[var(--text)] font-medium flex items-center gap-1">
            {totalStoppingTime}
            <span
              className={`w-2 h-2 rounded-full ${
                stoppingClass === 'quick'
                  ? 'bg-[var(--muted)]'
                  : stoppingClass === 'normal'
                  ? 'bg-[var(--primary)]'
                  : stoppingClass === 'long'
                  ? 'bg-[var(--accent)]'
                  : stoppingClass === 'very-long'
                  ? 'bg-[var(--aspiring)]'
                  : 'bg-[var(--perfect)]'
              }`}
            />
          </div>
        </div>
        <div className="bg-[var(--panel-bg)] p-2 rounded">
          <div className="text-[var(--muted)]">Peak Value</div>
          <div className="text-[var(--text)] font-medium">
            {peak.toLocaleString()}
          </div>
        </div>
        <div className="bg-[var(--panel-bg)] p-2 rounded">
          <div className="text-[var(--muted)]">Peak at Step</div>
          <div className="text-[var(--text)] font-medium">{peakIndex}</div>
        </div>
      </div>

      {/* Sequence preview */}
      <div className="space-y-1">
        <div className="text-sm text-[var(--muted)]">
          Sequence ({chain.length} numbers)
        </div>
        <div className="text-xs font-mono text-[var(--text)] max-h-32 overflow-y-auto p-2 bg-[var(--panel-bg)] rounded">
          {chain.slice(0, 50).map((n, i) => (
            <span key={i}>
              <span
                className={
                  i === 0
                    ? 'text-[var(--accent)] font-bold'
                    : i === peakIndex
                    ? 'text-[var(--perfect)]'
                    : n === 1
                    ? 'text-[var(--cycle)]'
                    : ''
                }
              >
                {n}
              </span>
              {i < chain.length - 1 && (
                <span className="text-[var(--muted)]"> → </span>
              )}
            </span>
          ))}
          {chain.length > 50 && (
            <span className="text-[var(--muted)]">... ({chain.length - 50} more)</span>
          )}
        </div>
      </div>
    </Panel>
  );
}
