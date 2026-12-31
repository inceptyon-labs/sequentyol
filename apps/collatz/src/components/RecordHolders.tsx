/**
 * Panel listing known record holders for steps-to-1 and peak value
 */

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Panel, SegmentThumb } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import { TOTAL_STOPPING_TIME_RECORDS, PEAK_RECORDS, RECORDS_VERIFIED_UP_TO } from '../core';

type RecordType = 'stoppingTime' | 'peak';

const TABS: readonly { value: RecordType; label: string; description: string }[] = [
  {
    value: 'stoppingTime',
    label: 'Steps to 1',
    description: 'Each number needs more steps to reach 1 than every smaller number',
  },
  { value: 'peak', label: 'Peak value', description: 'Each number climbs higher than every smaller number' },
];

interface Row {
  readonly n: number;
  readonly detail: string;
}

export function RecordHolders() {
  const [activeTab, setActiveTab] = useState<RecordType>('stoppingTime');
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const selectedNode = useCollatzStore((s) => s.selectedNode);
  const isTree = useCollatzStore((s) => s.view === 'tree');
  const isComputing = useCollatzStore((s) => s.isComputing);
  const computeSequence = useCollatzStore((s) => s.computeSequence);
  const focusNode = useCollatzStore((s) => s.focusNode);
  const buildTree = useCollatzStore((s) => s.buildTree);

  const rows = useMemo<Row[]>(
    () =>
      activeTab === 'stoppingTime'
        ? TOTAL_STOPPING_TIME_RECORDS.map((r) => ({ n: r.n, detail: `${r.stoppingTime} steps` }))
        : PEAK_RECORDS.map((r) => ({ n: r.n, detail: `peak ${r.peak.toLocaleString()}` })),
    [activeTab]
  );

  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-n="${selectedNode}"]`);
    if (!list || !row) return;
    // Scroll only the list, not every scrollable ancestor.
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) {
      // Stop at the top of a row, so none is cut in half under the heading.
      const first = [...list.querySelectorAll<HTMLElement>('[data-n]')].find((r) => r.offsetTop >= bottom - list.clientHeight);
      list.scrollTop = first?.offsetTop ?? top;
    }
  }, [selectedNode, activeTab]);

  const handleClick = (n: number) => {
    if (isTree) {
      buildTree(n);
    } else {
      computeSequence(n);
      focusNode(n);
    }
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    // Two tabs, so either arrow moves to the other one.
    const other = TABS.find((t) => t.value !== activeTab);
    if (!other) return;
    setActiveTab(other.value);
    document.getElementById(`${baseId}-tab-${other.value}`)?.focus();
  };

  const tab = TABS.find((t) => t.value === activeTab) ?? TABS[0];

  return (
    <Panel title="Record holders" description={`All of them up to ${RECORDS_VERIFIED_UP_TO.toLocaleString()}`} contentClassName="space-y-3">
      <div role="tablist" aria-label="Record type" className="flex rounded-lg p-0.5 theme-segmented">
        {TABS.map((t) => {
          const selected = t.value === activeTab;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              id={`${baseId}-tab-${t.value}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(t.value)}
              onKeyDown={onTabKeyDown}
              className={`relative flex-1 px-3 py-1.5 text-sm rounded-md font-medium ${
                selected ? 'theme-segmented-selected' : 'theme-segmented-option'
              }`}
            >
              {selected && <SegmentThumb group={baseId} />}
              <span className="relative">{t.label}</span>
            </button>
          );
        })}
      </div>

      <p className="text-sm text-theme-muted">{tab?.description}</p>

      <div
        ref={listRef}
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${activeTab}`}
        className="relative max-h-72 overflow-y-auto space-y-0.5 theme-scrollbar"
      >
        {rows.map((row, index) => {
          const selected = row.n === selectedNode;
          return (
            <button
              key={row.n}
              type="button"
              data-n={row.n}
              aria-current={selected ? 'true' : undefined}
              disabled={isComputing && !isTree}
              onClick={() => handleClick(row.n)}
              className={`w-full flex items-center justify-between px-2 py-1.5 text-sm rounded-md disabled:opacity-50 ${
                selected ? 'bg-theme-hover ring-1 ring-inset ring-theme-primary' : 'hover:bg-theme-hover'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="w-5 text-right text-xs tabular-nums text-theme-muted">{index + 1}</span>
                <span className="font-medium tabular-nums text-theme-text">{row.n.toLocaleString()}</span>
              </span>
              <span className="text-theme-muted tabular-nums">{row.detail}</span>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}
