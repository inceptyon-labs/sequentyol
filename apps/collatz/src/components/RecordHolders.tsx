/**
 * Panel showing known record holders for stopping time and peak values
 */

import { useState } from 'react';
import { Panel, Badge } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { TOTAL_STOPPING_TIME_RECORDS, PEAK_RECORDS } from '../core';

type RecordType = 'stoppingTime' | 'peak';

export function RecordHolders() {
  const [activeTab, setActiveTab] = useState<RecordType>('stoppingTime');
  const computeSequence = useCollatzStore((s) => s.computeSequence);
  const viewMode = useCollatzStore((s) => s.viewMode);
  const buildTree = useCollatzStore((s) => s.buildTree);

  const handleClick = (n: number) => {
    if (viewMode === 'forward') {
      computeSequence(n);
    } else {
      buildTree(n);
    }
  };

  const records = activeTab === 'stoppingTime'
    ? TOTAL_STOPPING_TIME_RECORDS
    : PEAK_RECORDS;

  return (
    <Panel title="Record Holders" className="space-y-3">
      {/* Tab buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('stoppingTime')}
          className={`flex-1 px-3 py-1.5 text-sm rounded transition-colors ${
            activeTab === 'stoppingTime'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--panel-bg)] text-[var(--text)] hover:bg-[var(--hover)]'
          }`}
        >
          Stopping Time
        </button>
        <button
          onClick={() => setActiveTab('peak')}
          className={`flex-1 px-3 py-1.5 text-sm rounded transition-colors ${
            activeTab === 'peak'
              ? 'bg-[var(--accent)] text-white'
              : 'bg-[var(--panel-bg)] text-[var(--text)] hover:bg-[var(--hover)]'
          }`}
        >
          Peak Value
        </button>
      </div>

      {/* Description */}
      <p className="text-xs text-[var(--muted)]">
        {activeTab === 'stoppingTime'
          ? 'Numbers with notably long total stopping times (steps to reach 1)'
          : 'Numbers that reach exceptionally high peak values'}
      </p>

      {/* Records list */}
      <div className="max-h-64 overflow-y-auto space-y-1">
        {records.slice(0, 15).map((record, index) => (
          <button
            key={record.n}
            onClick={() => handleClick(record.n)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-sm rounded hover:bg-[var(--hover)] transition-colors group"
          >
            <div className="flex items-center gap-2">
              <Badge variant="secondary" size="sm">
                #{index + 1}
              </Badge>
              <span className="text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                {record.n.toLocaleString()}
              </span>
            </div>
            <span className="text-[var(--muted)] font-mono text-xs">
              {activeTab === 'stoppingTime'
                ? `${'stoppingTime' in record ? record.stoppingTime : 0} steps`
                : 'peak' in record ? record.peak.toLocaleString() : '0'}
            </span>
          </button>
        ))}
      </div>

      {/* Note */}
      <p className="text-xs text-[var(--muted)] italic">
        Click any number to {viewMode === 'forward' ? 'compute its sequence' : 'build its tree'}
      </p>
    </Panel>
  );
}
