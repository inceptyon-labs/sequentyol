/**
 * How drivers are named and marked everywhere in the climb.
 */

import type { Driver } from '@sequentyol/math';

export const EFFECT: Record<Driver['effect'], { arrow: string; text: string; fill: string; ink: string }> = {
  rise: { arrow: '▲', text: 'tends to push up', fill: 'fill-theme-high-peak', ink: 'text-theme-high-peak' },
  fall: { arrow: '▼', text: 'tends to push down', fill: 'fill-theme-sociable', ink: 'text-theme-sociable' },
};

export function DriverLabel({ driver, withText = false }: { driver: Driver | null; withText?: boolean }) {
  if (!driver) return <span className="theme-muted">{withText ? 'No driver' : 'None'}</span>;
  const { arrow, text, ink } = EFFECT[driver.effect];
  return (
    <span className="whitespace-nowrap">
      <span className={ink} aria-hidden="true">
        {arrow}
      </span>{' '}
      <span className="tabular-nums">{driver.label}</span>
      <span className={withText ? '' : 'sr-only'}> {text}</span>
    </span>
  );
}
