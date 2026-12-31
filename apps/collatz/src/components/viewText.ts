import type { View } from '../state/store';

export const VIEW_TEXT: Record<View, { readonly label: string; readonly about: string }> = {
  graph: { label: 'Graph', about: 'Every step from a number down to 1' },
  tree: { label: 'Tree', about: 'Which numbers lead to a target' },
  hailstone: { label: 'Hailstone', about: 'Race up to 5 numbers down to 1' },
  rules: { label: 'Rules', about: 'Change the rule and see which loops turn up' },
  coral: { label: 'Coral', about: 'Thousands of paths drawn as one branching shape' },
};
