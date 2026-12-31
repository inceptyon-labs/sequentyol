/**
 * SettingsPanel - Graph stats and management (export, import, clear)
 */

import { useMemo, useRef, type ChangeEvent } from 'react';
import { Button, Panel } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { getGraphStats } from '../core/graph';

interface StatProps {
  label: string;
  value: number;
  className?: string;
}

function Stat({ label, value, className = '' }: StatProps) {
  return (
    <div>
      <div className="text-sm font-medium theme-muted mb-1">{label}</div>
      <div className={`text-2xl font-mono font-semibold ${className}`}>{value.toLocaleString()}</div>
    </div>
  );
}

export function SettingsPanel() {
  const graph = useStore((s) => s.graph);
  const isComputing = useStore((s) => s.isComputing);
  const exportGraphData = useStore((s) => s.exportGraphData);
  const importGraphData = useStore((s) => s.importGraphData);
  const clearGraph = useStore((s) => s.clearGraph);
  const setNotice = useStore((s) => s.setNotice);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => getGraphStats(graph), [graph]);
  const isEmpty = stats.nodeCount === 0;

  const handleExport = () => {
    try {
      const blob = new Blob([exportGraphData()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alyqon-graph-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setNotice({ kind: 'info', text: 'Graph exported.' });
    } catch {
      setNotice({ kind: 'error', text: 'Failed to export graph.' });
    }
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    file
      .text()
      .then((text) => {
        // A range started while the file was loading would overwrite the import.
        if (useStore.getState().isComputing) setNotice({ kind: 'error', text: 'Wait for the calculation to finish, then import again.' });
        else if (importGraphData(text)) setNotice({ kind: 'info', text: 'Graph imported.' });
        else setNotice({ kind: 'error', text: 'Failed to import graph: invalid format.' });
      })
      .catch(() => setNotice({ kind: 'error', text: 'Failed to read file.' }));
  };

  const handleClear = () => {
    if (isEmpty) return;
    if (window.confirm(`Clear graph with ${stats.nodeCount.toLocaleString()} nodes? This cannot be undone.`)) {
      clearGraph();
      setNotice({ kind: 'info', text: 'Graph cleared.' });
    }
  };

  return (
    <Panel title="Graph Management" storageKey="alyqon:settingsPanelOpen" contentClassName="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Stat label="Nodes" value={stats.nodeCount} />
        {stats.deficientCount > 0 && <Stat label="Deficient" value={stats.deficientCount} />}
        {stats.abundantCount > 0 && <Stat label="Abundant" value={stats.abundantCount} />}
        {stats.colossallyAbundantCount > 0 && (
          <Stat label="Colossally Abundant" value={stats.colossallyAbundantCount} className="text-theme-colossally-abundant" />
        )}
        {stats.perfectCount > 0 && <Stat label="Perfect" value={stats.perfectCount} className="theme-perfect" />}
        {stats.cycleCount > 0 && <Stat label="In Cycles" value={stats.cycleCount} className="theme-cycle" />}
      </div>

      <div className="flex flex-col gap-2">
        <Button variant="secondary" onClick={handleExport} disabled={isEmpty} aria-label="Export graph to JSON file">
          📥 Export Graph
        </Button>
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isComputing}
          aria-label="Import graph from JSON file"
        >
          📤 Import Graph
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImport}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
        <Button variant="danger" onClick={handleClear} disabled={isEmpty || isComputing} aria-label="Clear entire graph">
          🗑️ Clear Graph
        </Button>
      </div>
    </Panel>
  );
}
