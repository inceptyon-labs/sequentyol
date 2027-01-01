/**
 * Where every start from 1 to 10,000 ends under four rules, from scanRule() in
 * @sequentyol/math.
 */

export const RULES = ['3,1', '3,-1', '5,1', '7,1'] as const;
export type RuleKey = (typeof RULES)[number];

export interface Loop {
  readonly members: readonly number[];
  /** How many of the 10,000 starts end here */
  readonly starts: number;
}

interface RuleResult {
  readonly label: string;
  readonly summary: string;
  readonly loops: readonly Loop[];
}

const LIMIT_TEXT = 'climb past 9 quadrillion, where we stop following them.';

export const RESULTS: Record<RuleKey, RuleResult> = {
  '3,1': {
    label: '3n + 1',
    summary: 'All 10,000 numbers end in the same loop. Nobody has proved that every number does.',
    loops: [{ members: [1, 4, 2], starts: 10_000 }],
  },
  '3,-1': {
    label: '3n − 1',
    summary: 'Take 1 away instead of adding it, and the numbers from 1 to 10,000 end in three loops. Each one catches about a third of them.',
    loops: [
      { members: [1, 2], starts: 3244 },
      { members: [5, 14, 7, 20, 10], starts: 3213 },
      { members: [17, 50, 25, 74, 37, 110, 55, 164, 82, 41, 122, 61, 182, 91, 272, 136, 68, 34], starts: 3543 },
    ],
  },
  '5,1': {
    label: '5n + 1',
    summary: `Three loops catch 726 numbers. The other 9,274 ${LIMIT_TEXT}`,
    loops: [
      { members: [1, 6, 3, 16, 8, 4, 2], starts: 256 },
      { members: [13, 66, 33, 166, 83, 416, 208, 104, 52, 26], starts: 383 },
      { members: [17, 86, 43, 216, 108, 54, 27, 136, 68, 34], starts: 87 },
    ],
  },
  '7,1': {
    label: '7n + 1',
    summary: `One loop catches 82 numbers. The other 9,918 ${LIMIT_TEXT}`,
    loops: [{ members: [1, 8, 4, 2], starts: 82 }],
  },
};
