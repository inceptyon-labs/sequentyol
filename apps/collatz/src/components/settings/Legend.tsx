/**
 * Colour legend driven by the same buckets the canvas paints with
 */

import { cssColor, type ColorBucket } from '../../core';

export function Legend({ items }: { readonly items: readonly ColorBucket[] }) {
  return (
    <ul aria-label="Legend" className="grid gap-1.5 text-sm">
      {items.map((bucket) => (
        <li key={bucket.label} className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: cssColor(bucket.colorKey) }} />
          {bucket.label}
        </li>
      ))}
    </ul>
  );
}
