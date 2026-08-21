/**
 * Colour legend driven by the same buckets the canvas paints with
 */

import { cssColor, type ColorBucket } from '../../core';

export function Legend({ items }: { readonly items: readonly ColorBucket[] }) {
  return (
    <div className="space-y-1">
      <span className="text-sm font-medium theme-muted">Legend</span>
      <ul className="grid grid-cols-1 gap-1 text-xs">
        {items.map((bucket) => (
          <li key={bucket.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: cssColor(bucket.colorKey) }}
            />
            <span className="text-theme-text">{bucket.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
