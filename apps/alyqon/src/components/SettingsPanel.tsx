/**
 * SettingsPanel - Graph management (export, import, clear)
 */

import { useRef, useState, useEffect } from 'react';
import { useStore } from '../state/store';
import { getGraphStats } from '../core/graph';

export function SettingsPanel() {
  const { graph, exportGraphData, importGraphData, clearGraph } = useStore();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [collapsed, setCollapsed] = useState(() => {
    try {
      const stored = localStorage.getItem('alyqon:settingsPanelCollapsed');
      return stored === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alyqon:settingsPanelCollapsed', String(collapsed));
    } catch (error) {
      console.error('Failed to save collapsed state:', error);
    }
  }, [collapsed]);

  const stats = getGraphStats(graph);

  const handleExport = () => {
    try {
      const json = exportGraphData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alyqon-graph-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: 'Graph exported successfully' });
      setTimeout(() => { setMessage(null); }, 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to export graph' });
      setTimeout(() => { setMessage(null); }, 3000);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    file.text().then(text => {
      const success = importGraphData(text);
      if (success) {
        setMessage({ type: 'success', text: 'Graph imported successfully' });
      } else {
        setMessage({ type: 'error', text: 'Failed to import graph - invalid format' });
      }
      setTimeout(() => { setMessage(null); }, 3000);
    }).catch(() => {
      setMessage({ type: 'error', text: 'Failed to read file' });
      setTimeout(() => { setMessage(null); }, 3000);
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    if (stats.nodeCount === 0) return;

    if (window.confirm(`Clear graph with ${stats.nodeCount} nodes? This cannot be undone.`)) {
      clearGraph();
      setMessage({ type: 'success', text: 'Graph cleared' });
      setTimeout(() => { setMessage(null); }, 3000);
    }
  };

  return (
    <div className="theme-panel rounded-lg overflow-hidden">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        <h2 className="text-xl font-bold theme-heading">Graph Management</h2>
        <svg
          className={`w-5 h-5 transition-transform ${collapsed ? '' : 'rotate-180'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {!collapsed && (
        <div className="px-6 pb-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <div className="text-sm font-medium theme-muted mb-1">Nodes</div>
          <div className="text-2xl font-mono font-semibold">
            {stats.nodeCount}
          </div>
        </div>
        {stats.deficientCount > 0 && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">Deficient</div>
            <div className="text-2xl font-mono font-semibold">
              {stats.deficientCount}
            </div>
          </div>
        )}
        {stats.abundantCount > 0 && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">Abundant</div>
            <div className="text-2xl font-mono font-semibold">
              {stats.abundantCount}
            </div>
          </div>
        )}
        {stats.colossallyAbundantCount > 0 && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">Colossally Abundant</div>
            <div className="text-2xl font-mono font-semibold theme-colossally-abundant">
              {stats.colossallyAbundantCount}
            </div>
          </div>
        )}
        {stats.perfectCount > 0 && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">Perfect</div>
            <div className="text-2xl font-mono font-semibold theme-perfect">
              {stats.perfectCount}
            </div>
          </div>
        )}
        {stats.cycleCount > 0 && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">In Cycles</div>
            <div className="text-2xl font-mono font-semibold theme-cycle">
              {stats.cycleCount}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <button
          onClick={handleExport}
          disabled={stats.nodeCount === 0}
          className="w-full px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button-secondary"
          aria-label="Export graph to JSON file"
        >
          📥 Export Graph
        </button>

        <button
          onClick={handleImportClick}
          className="w-full px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button-secondary"
          aria-label="Import graph from JSON file"
        >
          📤 Import Graph
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImport}
          className="hidden"
          aria-hidden="true"
        />

        <button
          onClick={handleClear}
          disabled={stats.nodeCount === 0}
          className="w-full px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button-danger"
          aria-label="Clear entire graph"
        >
          🗑️ Clear Graph
        </button>
      </div>

          {/* Message */}
          {message && (
            <div
              className={`mt-4 p-3 rounded-lg text-sm font-medium ${
                message.type === 'success'
                  ? 'theme-message-success'
                  : 'theme-message-error'
              }`}
              role={message.type === 'error' ? 'alert' : 'status'}
              aria-live="polite"
            >
              {message.text}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
