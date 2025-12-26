/**
 * NodeModal - Modal popup displaying detailed node information
 */

import { useEffect } from 'react';
import { useStore } from '../state/store';
import { properDivisors, getNumberProperties, primeFactorization } from '../core/aliquot';

const CLASS_LABELS = {
  deficient: 'Deficient',
  perfect: 'Perfect',
  abundant: 'Abundant',
};

export function NodeModal() {
  const { selectedNode, selectNode } = useStore();

  // Handle Escape key and body scroll
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        selectNode(null);
      }
    };

    if (selectedNode) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedNode, selectNode]);

  const handleClose = () => {
    selectNode(null);
  };

  if (!selectedNode) return null;

  const { value, s, class: classification, flags } = selectedNode;
  const divisors = value > 1 ? properDivisors(value) : [];
  const primeFactors = value > 1 ? primeFactorization(value) : [];
  const properties = value > 0 ? getNumberProperties(value) : null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="theme-panel rounded-xl shadow-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto theme-scrollbar">
        {/* Header */}
        <div className="sticky top-0 theme-panel border-b theme-border px-4 py-3 flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-bold theme-heading">
            Number Analysis
          </h2>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors focus:outline-none focus:ring-2 theme-primary"
            aria-label="Close modal"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Value */}
          <div className="text-center">
            <div className="text-3xl font-mono font-bold theme-primary mb-1">
              {value.toLocaleString()}
            </div>
            {s !== undefined && (
              <div className="text-sm theme-muted">
                s(n) = <span className="font-mono font-semibold">{s.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Classification & Prime */}
          <div className="text-center flex flex-wrap gap-2 justify-center">
            {classification && (
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-semibold theme-badge-${classification}`}
              >
                {CLASS_LABELS[classification]}
              </span>
            )}
            {properties && properties.isPrime && (
              <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold theme-badge-cycle">
                Prime
              </span>
            )}
            {properties && properties.isColossallyAbundant && (
              <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold theme-badge-perfect">
                Colossally Abundant
              </span>
            )}
          </div>

          {/* Abundance Metrics */}
          {properties && (
            <div>
              <h3 className="text-sm font-bold theme-heading mb-2">Abundance Metrics</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="px-3 py-2 rounded-lg theme-chip">
                  <div className="text-xs theme-muted mb-0.5">Abundance</div>
                  <div className="text-base font-mono font-semibold">
                    {properties.abundance > 0 ? '+' : ''}{properties.abundance}
                  </div>
                </div>
                <div className="px-3 py-2 rounded-lg theme-chip">
                  <div className="text-xs theme-muted mb-0.5">Abundancy Index</div>
                  <div className="text-base font-mono font-semibold">
                    {properties.abundancyIndex.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sequence Flags */}
          {flags && Object.keys(flags).length > 0 && (
            <div>
              <h3 className="text-sm font-bold theme-heading mb-2">Sequence Properties</h3>
              <div className="flex flex-wrap gap-2">
                {flags.perfect && (
                  <span className="px-2 py-1 rounded-lg text-xs font-medium theme-badge-perfect">
                    ✨ Perfect Number
                  </span>
                )}
                {flags.aspiring && (
                  <span className="px-2 py-1 rounded-lg text-xs font-medium theme-badge-aspiring">
                    ⭐ Aspiring Number
                  </span>
                )}
                {flags.amicable && (
                  <span className="px-2 py-1 rounded-lg text-xs font-medium theme-badge-cycle">
                    💕 Amicable Number
                  </span>
                )}
                {flags.sociable && (
                  <span className="px-2 py-1 rounded-lg text-xs font-medium theme-badge-cycle">
                    🔗 Sociable Number
                  </span>
                )}
                {flags.inCycle && !flags.perfect && !flags.amicable && !flags.sociable && (
                  <span className="px-2 py-1 rounded-lg text-xs font-medium theme-badge-cycle">
                    In Cycle
                  </span>
                )}
                {flags.terminal && (
                  <span className="px-2 py-1 rounded-lg text-xs font-medium theme-badge-terminal">
                    Terminal
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Prime Factors */}
          {primeFactors.length > 0 && (
            <div>
              <h3 className="text-sm font-bold theme-heading mb-2">
                Prime Factors
              </h3>
              <div className="flex flex-wrap gap-1.5 p-2 rounded-lg theme-chip">
                {primeFactors.map((p, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md text-xs font-mono bg-white bg-opacity-50 dark:bg-black dark:bg-opacity-20"
                  >
                    {p.toLocaleString()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Proper Divisors */}
          {divisors.length > 0 && (
            <div>
              <h3 className="text-sm font-bold theme-heading mb-2">
                Proper Divisors ({divisors.length})
              </h3>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto theme-scrollbar p-2 rounded-lg theme-chip">
                {divisors.map((d) => (
                  <span
                    key={d}
                    className="px-2 py-0.5 rounded-md text-xs font-mono bg-white bg-opacity-50 dark:bg-black dark:bg-opacity-20"
                  >
                    {d.toLocaleString()}
                  </span>
                ))}
              </div>
              <div className="text-xs theme-muted mt-1.5 text-center">
                Sum of divisors: {divisors.reduce((a, b) => a + b, 0).toLocaleString()}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
