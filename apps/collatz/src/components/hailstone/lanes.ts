/**
 * How each racing lane looks. The first four colours stay apart with red-green
 * colour blindness in all three themes. The fifth can be mistaken for the third,
 * so the dash pattern and the number beside each runner also tell lanes apart.
 */

import type { ColorKey } from '../../core';

export interface Lane {
  readonly colorKey: ColorKey;
  readonly dash: readonly number[];
}

const FIRST_LANE: Lane = { colorKey: 'sociable', dash: [] };

const LANES: readonly Lane[] = [
  FIRST_LANE,
  { colorKey: 'highPeak', dash: [9, 5] },
  { colorKey: 'colossallyAbundant', dash: [2, 4] },
  { colorKey: 'text', dash: [12, 4, 2, 4] },
  { colorKey: 'amicable', dash: [5, 3] },
];

/** The selected number when it is on the chart but not in the race. */
export const REFERENCE_LANE: Lane = { colorKey: 'muted', dash: [1, 4] };

export function laneStyle(index: number): Lane {
  return LANES[index % LANES.length] ?? FIRST_LANE;
}
