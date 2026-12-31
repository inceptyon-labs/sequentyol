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
  /** Colour of these numbers in the graph */
  mark?: string;
  cases: SpecialCase[];
}

const CATEGORIES: Category[] = [
  {
    label: 'Perfect',
    mark: 'bg-theme-perfect',
    cases: [
      { value: 6, tooltip: 's(6) = 6: a fixed point (1-cycle)' },
      { value: 28, tooltip: 's(28) = 28: a fixed point (1-cycle)' },
      { value: 496, tooltip: 's(496) = 496: a fixed point (1-cycle)' },
      { value: 8128, tooltip: 's(8128) = 8128: a fixed point (1-cycle)' },
    ],
  },
  {
    label: 'Amicable',
    mark: 'bg-theme-amicable',
    cases: [
      { value: 220, tooltip: 'Amicable with 284 (2-cycle)' },
      { value: 284, tooltip: 'Amicable with 220 (2-cycle)' },
      { value: 1184, tooltip: 'Amicable with 1210 (2-cycle)' },
      { value: 1210, tooltip: 'Amicable with 1184 (2-cycle)' },
    ],
  },
  {
    label: 'Sociable',
    mark: 'bg-theme-sociable',
    cases: [
      { value: 12496, tooltip: 'Enters a 5-cycle' },
      { value: 14316, tooltip: 'Enters a 28-cycle' },
    ],
  },
  {
    label: 'Nobody knows how these end',
    cases: [
      { value: 276, tooltip: 'Fate unknown; exceeds 10¹² after 57 steps' },
      { value: 552, tooltip: 'Fate unknown; exceeds 10¹² after 62 steps' },
      { value: 564, tooltip: 'Fate unknown; exceeds 10¹² after 77 steps' },
      { value: 660, tooltip: 'Fate unknown; exceeds 10¹² after 79 steps' },
      { value: 966, tooltip: 'Fate unknown; exceeds 10¹² after 67 steps' },
    ],
  },
  {
    label: 'Climb high',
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
      title="Famous numbers"
      storageKey="alyqon:specialCasesExpanded"
      contentClassName="space-y-3"
    >
      {CATEGORIES.map((category) => (
        <div key={category.label}>
          <div className="mb-1.5 flex items-center gap-2 text-sm theme-muted">
            {category.mark && <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${category.mark}`} />}
            {category.label}
          </div>
          <div className="flex flex-wrap gap-1.5">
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
                  className="theme-chip-toggle rounded-md px-2.5 py-1 text-sm tabular-nums disabled:cursor-not-allowed disabled:opacity-50"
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
