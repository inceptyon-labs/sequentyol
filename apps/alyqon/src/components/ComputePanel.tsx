/**
 * ComputePanel - wraps the InputBar inside a styled panel.
 */

import { useState, useEffect } from 'react';
import { InputBar } from './InputBar';
import { useStore } from '../state/store';

interface SpecialCase {
  value: number;
  label: string;
  category: string;
}

const SPECIAL_CASES: SpecialCase[] = [
  // Perfect Numbers
  { value: 6, label: '6', category: '✨ Perfect' },
  { value: 28, label: '28', category: '✨ Perfect' },
  { value: 496, label: '496', category: '✨ Perfect' },
  { value: 8128, label: '8,128', category: '✨ Perfect' },

  // Amicable Pairs
  { value: 220, label: '220', category: '💕 Amicable' },
  { value: 284, label: '284', category: '💕 Amicable' },
  { value: 1184, label: '1,184', category: '💕 Amicable' },
  { value: 1210, label: '1,210', category: '💕 Amicable' },

  // Sociable Numbers
  { value: 12496, label: '12,496', category: '🔗 Sociable (5-cycle)' },
  { value: 14316, label: '14,316', category: '🔗 Sociable (28-cycle)' },

  // Lehmer Five (open-ended sequences)
  { value: 138, label: '138', category: '🔬 Lehmer Five' },
  { value: 276, label: '276', category: '🔬 Lehmer Five' },
  { value: 552, label: '552', category: '🔬 Lehmer Five' },
  { value: 564, label: '564', category: '🔬 Lehmer Five' },
  { value: 660, label: '660', category: '🔬 Lehmer Five' },
];

export function ComputePanel() {
  const { selectedSpecialCases, removeSequence, addSelectedSpecialCase, removeSelectedSpecialCase } = useStore();

  const [collapsed, setCollapsed] = useState(() => {
    try {
      const stored = localStorage.getItem('alyqon:computePanelCollapsed');
      return stored === 'true';
    } catch {
      return false;
    }
  });

  const [specialCasesExpanded, setSpecialCasesExpanded] = useState(() => {
    try {
      const stored = localStorage.getItem('alyqon:specialCasesExpanded');
      return stored !== 'false'; // Default to expanded
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alyqon:computePanelCollapsed', String(collapsed));
    } catch (error) {
      console.error('Failed to save collapsed state:', error);
    }
  }, [collapsed]);

  useEffect(() => {
    try {
      localStorage.setItem('alyqon:specialCasesExpanded', String(specialCasesExpanded));
    } catch (error) {
      console.error('Failed to save special cases state:', error);
    }
  }, [specialCasesExpanded]);

  const handleSpecialCaseClick = (value: number) => {
    // If this special case is already selected, remove it from the graph
    if (selectedSpecialCases.includes(value)) {
      removeSequence(value);
      removeSelectedSpecialCase(value);
    } else {
      // Otherwise, compute it and mark it as selected
      addSelectedSpecialCase(value);
      // Dispatch a custom event that InputBar can listen to
      window.dispatchEvent(new CustomEvent('fillInput', { detail: { value } }));
    }
  };

  // Group special cases by category
  const groupedCases = SPECIAL_CASES.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category]!.push(item);
    return acc;
  }, {} as Record<string, SpecialCase[]>);

  return (
    <div className="theme-panel rounded-lg overflow-hidden">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
      >
        <div className="text-left">
          <h2 className="text-lg sm:text-xl font-bold theme-heading">Compute</h2>
          <p className="text-xs sm:text-sm theme-muted">
            Enter a single value or range with optional reachability filter.
          </p>
        </div>
        <svg
          className={`w-5 h-5 flex-shrink-0 ml-2 transition-transform ${collapsed ? '' : 'rotate-180'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {!collapsed && (
        <div className="px-4 pb-4 space-y-4">
          <InputBar />

          {/* Special Cases Section */}
          <div className="border-t theme-border pt-4">
            <button
              onClick={() => setSpecialCasesExpanded(!specialCasesExpanded)}
              className="w-full flex items-center justify-between mb-3 hover:opacity-80 transition-opacity"
            >
              <span className="text-sm font-semibold theme-heading">
                ✨ Try Special Cases
              </span>
              <svg
                className={`w-4 h-4 transition-transform ${specialCasesExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {specialCasesExpanded && (
              <div className="space-y-3">
                {Object.entries(groupedCases).map(([category, cases]) => (
                  <div key={category}>
                    <div className="text-xs font-medium theme-muted mb-2">
                      {category}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {cases.map((item) => {
                        const isSelected = selectedSpecialCases.includes(item.value);
                        return (
                          <button
                            key={item.value}
                            onClick={() => handleSpecialCaseClick(item.value)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-mono font-medium transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                              isSelected
                                ? 'bg-blue-500 text-white dark:bg-blue-600 ring-2 ring-blue-400'
                                : 'theme-chip hover:theme-chip-hover'
                            }`}
                            title={isSelected ? `Click to remove ${item.value} from graph` : `Click to compute sequence for ${item.value}`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
