/**
 * The smallest pair, worked out, to show what the scan looks for
 */

import { properDivisors } from '@sequentyol/math';

const PAIR = [220, 284] as const;

export function WorkedPair() {
  return (
    <figure aria-label="220 and 284 lead to each other" className="space-y-5">
      {PAIR.map((n, i) => (
        <div key={n}>
          <p className="font-display text-6xl font-bold leading-none tabular-nums xl:text-7xl">{n}</p>
          <p className="mt-2 tabular-nums theme-muted">
            {properDivisors(n).join(' + ')} <strong className="whitespace-nowrap text-theme-text">= {PAIR[1 - i]}</strong>
          </p>
        </div>
      ))}
    </figure>
  );
}
