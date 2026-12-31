/**
 * SettingsPanel - What is in the graph, and what can be done with all of it
 */

import { useRef, type ChangeEvent } from 'react';
import { Button, Panel } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { GraphLegend } from './GraphLegend';
import { JumpToNumber } from './JumpToNumber';

export function SettingsPanel() {
  const isComputing = useStore((s) => s.isComputing);
  const exportGraphData = useStore((s) => s.exportGraphData);
  const importGraphData = useStore((s) => s.importGraphData);
  const clearGraph = useStore((s) => s.clearGraph);
  const setNotice = useStore((s) => s.setNotice);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const nodeCount = useStore((s) => s.graph.nodes.size);
  const longest = useStore((s) => s.longestSequence);
  const isEmpty = nodeCount === 0;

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
    if (window.confirm(`Clear graph with ${nodeCount.toLocaleString()} numbers? This cannot be undone.`)) {
      clearGraph();
      setNotice({ kind: 'info', text: 'Graph cleared.' });
    }
  };

  return (
    <Panel title="Graph" storageKey="alyqon:settingsPanelOpen" contentClassName="space-y-4">
      {isEmpty ? <p className="text-sm theme-muted">Nothing here yet.</p> : <GraphLegend />}
      {longest && (
        <p className="text-sm theme-muted">
          The longest sequence starts at{' '}
          <strong className="tabular-nums text-theme-text">{longest.startValue.toLocaleString()}</strong> and has{' '}
          {longest.length.toLocaleString()} numbers.
        </p>
      )}
      <JumpToNumber />

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={handleExport} disabled={isEmpty} aria-label="Export graph to JSON file">
          Export
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isComputing}
          aria-label="Import graph from JSON file"
        >
          Import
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
        <Button
          size="sm"
          variant="danger"
          onClick={handleClear}
          disabled={isEmpty || isComputing}
          aria-label="Clear entire graph"
          className="ml-auto"
        >
          Clear
        </Button>
      </div>
    </Panel>
  );
}
