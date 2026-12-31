/**
 * Reads what earlier visits saved under `collatz:v1`. Older versions stored a
 * view mode and a chart type where there is now one view.
 */

import { VIEWS, type CollatzState, type View } from './types';

type Saved = Partial<CollatzState> & { readonly viewMode?: unknown; readonly chartMode?: unknown };

function savedView({ view, viewMode, chartMode }: Saved): View {
  if (view !== undefined && VIEWS.includes(view)) return view;
  if (viewMode === 'tree') return 'tree';
  return chartMode === 'hailstone' ? 'hailstone' : 'graph';
}

export function restoreSaved(saved: unknown): Partial<CollatzState> {
  if (typeof saved !== 'object' || saved === null) return {};
  const { viewMode, chartMode, ...rest } = saved as Saved;
  return { ...rest, view: savedView({ ...rest, viewMode, chartMode }) };
}
