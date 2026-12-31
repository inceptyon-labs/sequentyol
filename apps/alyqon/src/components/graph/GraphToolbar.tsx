/**
 * Floating zoom / fit / labels controls over the graph canvas.
 */

import { Button } from '@sequentyol/ui';

interface GraphToolbarProps {
  onTidy: () => void;
  canTidy: boolean;
  onFit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
}

export function GraphToolbar({ onTidy, canTidy, onFit, onZoomIn, onZoomOut, showLabels, onToggleLabels }: GraphToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Graph controls"
      className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-lg p-1 theme-panel "
    >
      <Button variant="ghost" size="sm" onClick={onTidy} disabled={!canTidy} title="Spread the numbers out so none overlap">
        Tidy
      </Button>
      <Button variant="ghost" size="sm" onClick={onFit} title="Fit graph to view" aria-label="Fit graph to view">
        Fit
      </Button>
      <Button variant="ghost" size="sm" onClick={onZoomIn} title="Zoom in" aria-label="Zoom in">
        +
      </Button>
      <Button variant="ghost" size="sm" onClick={onZoomOut} title="Zoom out" aria-label="Zoom out">
        −
      </Button>
      <button
        type="button"
        onClick={onToggleLabels}
        aria-pressed={showLabels}
        title={showLabels ? 'Hide the number on each dot' : 'Show the number on each dot'}
        className="theme-chip-toggle rounded-lg px-2 py-1 text-sm font-medium"
      >
        Numbers
      </button>
    </div>
  );
}
