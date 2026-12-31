/**
 * What the colours in the graph mean, with how many numbers have each one
 */

import { useMemo } from 'react';
import { THEME_CSS_VARS, type ThemeColors } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { nodeColorKey } from './graph/colors';

const KINDS: ReadonlyArray<readonly [key: keyof ThemeColors, label: string]> = [
  ['primary', 'Deficient'],
  ['accent', 'Abundant'],
  ['colossallyAbundant', 'Colossally abundant'],
  ['perfect', 'Perfect'],
  ['aspiring', 'Leads to a perfect number'],
  ['amicable', 'Amicable'],
  ['sociable', 'Sociable'],
  ['cycle', 'In a loop'],
  ['edge', 'End'],
];

export function GraphLegend() {
  const graph = useStore((s) => s.graph);
  const counts = useMemo(() => {
    const byKey = new Map<keyof ThemeColors, number>();
    graph.nodes.forEach((node) => {
      const key = nodeColorKey(node);
      byKey.set(key, (byKey.get(key) ?? 0) + 1);
    });
    return byKey;
  }, [graph]);

  return (
    <dl className="grid gap-1.5 text-sm">
      {KINDS.map(([key, label]) => {
        const count = counts.get(key);
        if (count === undefined) return null;
        return (
          <div key={key} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ backgroundColor: `var(${THEME_CSS_VARS[key]})` }} />
            <dt className="flex-1">{label}</dt>
            <dd className="font-semibold tabular-nums">{count.toLocaleString()}</dd>
          </div>
        );
      })}
      <div className="flex items-center gap-2 border-t border-theme-border pt-1.5">
        <dt className="flex-1">Numbers in the graph</dt>
        <dd className="font-semibold tabular-nums">{graph.nodes.size.toLocaleString()}</dd>
      </div>
    </dl>
  );
}
