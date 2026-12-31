/**
 * Puts both sequences of a number on the same axes.
 */

import type { SequenceView } from '../../lib/sequences';
import { linePath, makeAxes, type Axes } from './scale';

export interface TwinLine {
  readonly kind: SequenceView['kind'];
  readonly values: readonly number[];
  readonly path: string;
  /** Index of the highest value when it deserves a label */
  readonly peak: number | null;
  readonly endText: string;
}

export interface TwinLayout extends Axes {
  readonly last: number;
  readonly lines: readonly TwinLine[];
}

const END_TEXT = { loop: 'repeats forever', cut: 'keeps going' } as const;

/** Repeats a loop until the end of the chart, because it never stops. */
function fill({ chain, values, ending }: SequenceView, length: number): readonly number[] {
  const again = values[chain.length];
  if (ending !== 'loop' || again === undefined) return values;
  const loop = chain.slice(chain.indexOf(again));
  return [...chain, ...Array.from({ length: Math.max(0, length - chain.length) }, (_, i) => loop[i % loop.length] ?? 0)];
}

export function layoutTwin(views: readonly SequenceView[], width: number, height: number): TwinLayout {
  const length = Math.max(...views.map((view) => view.values.length));
  const filled = views.map((view) => fill(view, length));
  const high = Math.max(...filled.map((values) => Math.max(...values)));
  const axes = makeAxes({ low: 0, high, last: length - 1, width, height });

  return {
    ...axes,
    last: length - 1,
    lines: views.map((view, i) => {
      const values = filled[i] ?? [];
      return {
        kind: view.kind,
        values,
        path: linePath(values, axes),
        // A peak at the start is the number itself, which is already on the page.
        peak: view.peakIndex === 0 ? null : view.peakIndex,
        endText: view.ending === 'end' ? `step ${values.length - 1}` : END_TEXT[view.ending],
      };
    }),
  };
}
