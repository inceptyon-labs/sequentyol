/**
 * SpecialCases - one-click chips for famous aliquot starting values
 */

import { Panel } from '@sequentyol/ui';
import { useStore } from '../state/store';

interface SpecialCase {
  value: number;
  tooltip: string;
}

interface Category {
  label: string;
  cases: SpecialCase[];
}

const CATEGORIES: Category[] = [
  {
    label: '✨ Perfect',
    cases: [
      { value: 6, tooltip: 's(6) = 6: a fixed point (1-cycle)' },
      { value: 28, tooltip: 's(28) = 28: a fixed point (1-cycle)' },
      { value: 496, tooltip: 's(496) = 496: a fixed point (1-cycle)' },
      { value: 8128, tooltip: 's(8128) = 8128: a fixed point (1-cycle)' },
    ],
  },
  {
    label: '💕 Amicable',
    cases: [
      { value: 220, tooltip: 'Amicable with 284 (2-cycle)' },
      { value: 284, tooltip: 'Amicable with 220 (2-cycle)' },
      { value: 1184, tooltip: 'Amicable with 1210 (2-cycle)' },
      { value: 1210, tooltip: 'Amicable with 1184 (2-cycle)' },
    ],
  },
  {
    label: '🔗 Sociable',
    cases: [
      { value: 12496, tooltip: 'Enters a 5-cycle' },
      { value: 14316, tooltip: 'Enters a 28-cycle' },
    ],
  },
  {
    label: '🔬 Lehmer Five (open-ended; truncated at 10¹²)',
    cases: [
      { value: 276, tooltip: 'Fate unknown; exceeds 10¹² after 57 steps' },
      { value: 552, tooltip: 'Fate unknown; exceeds 10¹² after 62 steps' },
      { value: 564, tooltip: 'Fate unknown; exceeds 10¹² after 77 steps' },
      { value: 660, tooltip: 'Fate unknown; exceeds 10¹² after 79 steps' },
      { value: 966, tooltip: 'Fate unknown; exceeds 10¹² after 67 steps' },
    ],
  },
  {
    label: '🧗 Long climbers',
    cases: [
      { value: 138, tooltip: 'Peaks near 1.8×10¹¹ and terminates after 178 steps' },
      { value: 840, tooltip: 'Climbs fast; exceeds 10¹² after 29 steps (truncated here)' },
    ],
  },
];

export function SpecialCases() {
  const selected = useStore((s) => s.selectedSpecialCases);
  const isComputing = useStore((s) => s.isComputing);
  const computeSequence = useStore((s) => s.computeSequence);
  const removeSequence = useStore((s) => s.removeSequence);
  const addSelectedSpecialCase = useStore((s) => s.addSelectedSpecialCase);

  const toggle = (value: number) => {
    if (selected.includes(value)) {
      removeSequence(value);
    } else {
      void computeSequence(value).then((added) => {
        if (added) addSelectedSpecialCase(value);
      });
    }
  };

  return (
    <Panel
      title="✨ Try Special Cases"
      storageKey="alyqon:specialCasesExpanded"
      className="border-0"
      contentClassName="space-y-3"
    >
      {CATEGORIES.map((category) => (
        <div key={category.label}>
          <div className="text-xs font-medium theme-muted mb-2">{category.label}</div>
          <div className="flex flex-wrap gap-2">
            {category.cases.map((item) => {
              const isSelected = selected.includes(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => toggle(item.value)}
                  disabled={isComputing}
                  aria-pressed={isSelected}
                  title={`${item.tooltip}. ${isSelected ? 'Click to remove from graph.' : 'Click to compute.'}`}
                  className="theme-chip-toggle px-3 py-1.5 rounded-lg text-sm font-mono font-medium transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {item.value.toLocaleString()}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </Panel>
  );
}
