/**
 * SequencePanel - Displays the last computed aliquot sequence
 */

import { useState, useEffect } from 'react';
import { useStore } from '../state/store';

interface CollapsedState {
  longest: boolean;
  truncated: boolean;
  highlighted: boolean;
  lastSequence: boolean;
}

export function SequencePanel() {
  const { lastSequence, longestSequence, truncatedSequences, reachabilityFilter, highlightedSequence } = useStore();

  // Load collapsed state from localStorage
  const [collapsed, setCollapsed] = useState<CollapsedState>(() => {
    try {
      const stored = localStorage.getItem('alyqon:panelCollapsed');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load collapsed state:', error);
    }
    return { longest: false, truncated: false, highlighted: false, lastSequence: false };
  });

  // Save collapsed state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('alyqon:panelCollapsed', JSON.stringify(collapsed));
    } catch (error) {
      console.error('Failed to save collapsed state:', error);
    }
  }, [collapsed]);

  const togglePanel = (panel: keyof CollapsedState) => {
    setCollapsed(prev => ({ ...prev, [panel]: !prev[panel] }));
  };

  const showHighlighted = !!highlightedSequence;

  // For status badges, use lastSequence data if available (only meaningful for computed sequences)
  const { cycle } = lastSequence || { cycle: null };

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Longest Sequence Panel - Always show if available */}
      {longestSequence && (
        <div className="theme-panel rounded-lg overflow-hidden">
          <button
            onClick={() => togglePanel('longest')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <h2 className="text-xl font-bold theme-heading">
              Longest Sequence Found
            </h2>
            <svg
              className={`w-5 h-5 transition-transform ${collapsed.longest ? '' : 'rotate-180'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {!collapsed.longest && (
            <div className="px-6 pb-6 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm theme-muted">Start Value:</span>
                <span className="font-mono font-semibold text-2xl theme-primary">
                  {longestSequence.startValue.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm theme-muted">Length:</span>
                <span className="font-mono font-semibold text-2xl">
                  {longestSequence.length.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Truncated Sequences Panel */}
      {truncatedSequences && truncatedSequences.length > 0 && (
        <div className="theme-panel rounded-lg overflow-hidden">
          <button
            onClick={() => togglePanel('truncated')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <h2 className="text-xl font-bold theme-heading">
              ⚠️ Truncated Sequences
            </h2>
            <svg
              className={`w-5 h-5 transition-transform ${collapsed.truncated ? '' : 'rotate-180'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {!collapsed.truncated && (
            <div className="px-6 pb-6">
              <p className="text-xs theme-muted mb-3">
                These sequences exceeded the maximum value limit of 1 trillion
              </p>
              <div className="space-y-2 max-h-64 overflow-y-auto theme-scrollbar">
                {truncatedSequences.map((trunc, idx) => (
                  <div key={idx} className="px-3 py-2 rounded-lg theme-chip text-sm">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-mono font-semibold theme-primary">
                        {trunc.startValue.toLocaleString()}
                      </span>
                      <span className="text-xs theme-muted">→</span>
                      <span className="font-mono text-xs theme-error">
                        {trunc.overflowValue.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sequence Display Panel */}
      {(!lastSequence && !highlightedSequence) ? (
        <div className="theme-panel rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4 theme-heading">
            Sequence
          </h2>
          <p className="theme-muted text-sm">
            Enter a number and compute to see the aliquot sequence, or click a link to highlight a sequence path
          </p>
        </div>
      ) : (
        <div className="theme-panel rounded-lg overflow-hidden">
          {/* Highlighted Sequence Section */}
          {showHighlighted && (
            <>
              <button
                onClick={() => togglePanel('highlighted')}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <h2 className="text-xl font-bold theme-heading">
                  Highlighted Sequence
                </h2>
                <svg
                  className={`w-5 h-5 transition-transform ${collapsed.highlighted ? '' : 'rotate-180'}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {!collapsed.highlighted && (
                <div className="px-6 pb-6 space-y-4">
                  {/* Sequence Length */}
                  <div>
                    <div className="text-sm font-medium theme-muted mb-1">
                      Sequence Length
                    </div>
                    <div className="text-2xl font-mono font-semibold">
                      {highlightedSequence.length.toLocaleString()}
                    </div>
                  </div>

                  {/* Sequence Chain */}
                  <div>
                    <div className="text-sm font-medium theme-muted mb-2">
                      Sequence Chain
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-48 overflow-y-auto theme-scrollbar">
                      {highlightedSequence.chain.map((n, idx) => (
                        <span key={`${n}-${idx}`} className="flex items-center gap-1">
                          <span
                            className={`px-2 py-1 rounded font-mono text-xs ${
                              reachabilityFilter !== null && n === reachabilityFilter
                                ? 'theme-chip-reachable'
                                : n === 0
                                ? 'theme-chip-terminal'
                                : 'theme-chip'
                            }`}
                          >
                            {n.toLocaleString()}
                          </span>
                          {idx < highlightedSequence.chain.length - 1 && (
                            <span className="theme-muted text-xs">→</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Last Sequence Found Section */}
          {lastSequence && lastSequence.chain && (
            <>
              {showHighlighted && <div className="border-t theme-border" />}
              <button
                onClick={() => togglePanel('lastSequence')}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              >
                <h2 className="text-xl font-bold theme-heading">
                  Last Sequence Found
                </h2>
                <svg
                  className={`w-5 h-5 transition-transform ${collapsed.lastSequence ? '' : 'rotate-180'}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {!collapsed.lastSequence && (
                <div className="px-6 pb-6 space-y-4">
                  {/* Sequence Length */}
                  <div>
                    <div className="text-sm font-medium theme-muted mb-1">
                      Sequence Length
                    </div>
                    <div className="text-2xl font-mono font-semibold">
                      {lastSequence.chain.length.toLocaleString()}
                    </div>
                  </div>

                  {/* Cycle Info */}
                  {cycle && cycle.length > 0 && (
                    <div>
                      <div className="text-sm font-medium theme-muted mb-2">
                        Cycle Detected
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cycle.map((n, idx) => (
                          <span key={`${n}-${idx}`}>
                            <span className="px-2 py-1 rounded font-mono text-sm theme-chip-cycle">
                              {n.toLocaleString()}
                            </span>
                            {idx < cycle.length - 1 && (
                              <span className="mx-1 theme-muted">→</span>
                            )}
                          </span>
                        ))}
                        {cycle.length > 1 && (
                          <>
                            <span className="mx-1 theme-muted">→</span>
                            <span className="px-2 py-1 rounded font-mono text-sm theme-chip-cycle">
                              {cycle[0]?.toLocaleString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Sequence Chain */}
                  <div>
                    <div className="text-sm font-medium theme-muted mb-2">
                      Sequence Chain
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-48 overflow-y-auto theme-scrollbar">
                      {lastSequence.chain.map((n, idx) => (
                        <span key={`${n}-${idx}`} className="flex items-center gap-1">
                          <span
                            className={`px-2 py-1 rounded font-mono text-xs ${
                              reachabilityFilter !== null && n === reachabilityFilter
                                ? 'theme-chip-reachable'
                                : cycle && cycle.includes(n)
                                ? 'theme-chip-cycle'
                                : n === 0
                                ? 'theme-chip-terminal'
                                : 'theme-chip'
                            }`}
                          >
                            {n.toLocaleString()}
                          </span>
                          {idx < lastSequence.chain.length - 1 && (
                            <span className="theme-muted text-xs">→</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
