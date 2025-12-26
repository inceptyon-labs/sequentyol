/**
 * NodeDetails - Displays detailed information about selected node
 */

import { useStore } from '../state/store';
import { properDivisors, getNumberProperties, isColossallyAbundant } from '../core/aliquot';

const CLASS_LABELS = {
  deficient: 'Deficient',
  perfect: 'Perfect',
  abundant: 'Abundant',
};

const CLASS_DESCRIPTIONS = {
  deficient: 's(n) < n - sum of divisors is less than n',
  perfect: 's(n) = n - sum of divisors equals n',
  abundant: 's(n) > n - sum of divisors exceeds n',
};

export function NodeDetails() {
  const { selectedNode, graph } = useStore();

  // Calculate sequence length from this node
  const getSequenceLength = (startNode: number): number => {
    const visited = new Set<number>();
    let current = startNode;
    let length = 1;

    while (current !== 0 && !visited.has(current)) {
      visited.add(current);
      // Find the outgoing edge from current node
      const edge = graph.edges.find(e => e.source === current);
      if (!edge) break; // No outgoing edge, terminal node
      current = edge.target;
      length++;
    }

    return length;
  };

  if (!selectedNode) {
    return (
      <div className="theme-panel rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 theme-heading">Node Details</h2>
        <p className="theme-muted text-sm">
          Click on a node in the graph to view its details
        </p>
      </div>
    );
  }

  const { value, s, class: classification, flags } = selectedNode;
  const divisors = value > 1 ? properDivisors(value) : [];
  const properties = value > 0 ? getNumberProperties(value) : null;
  const sequenceLength = getSequenceLength(selectedNode.id);

  return (
    <div className="theme-panel rounded-lg p-6">
      <h2 className="text-xl font-bold mb-4 theme-heading">Node Details</h2>

      <div className="space-y-4">
        {/* Value */}
        <div>
          <div className="text-sm font-medium theme-muted mb-1">Value</div>
          <div className="text-3xl font-mono font-bold theme-primary">
            {value.toLocaleString()}
          </div>
        </div>

        {/* Sequence Length */}
        <div>
          <div className="text-sm font-medium theme-muted mb-1">
            Sequence Length from this Node
          </div>
          <div className="text-xl font-mono font-semibold">
            {sequenceLength.toLocaleString()}
          </div>
          <div className="text-xs theme-muted mt-1">
            Steps to reach terminal or cycle
          </div>
        </div>

        {/* Aliquot Sum */}
        {s !== undefined && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">
              Aliquot Sum s(n)
            </div>
            <div className="text-2xl font-mono font-semibold">
              {s.toLocaleString()}
            </div>
          </div>
        )}

        {/* Classification */}
        {classification && (
          <div>
            <div className="text-sm font-medium theme-muted mb-1">
              Classification
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold theme-badge-${classification}`}
              >
                {CLASS_LABELS[classification]}
              </span>
            </div>
            <div className="text-xs theme-muted mt-1">
              {CLASS_DESCRIPTIONS[classification]}
            </div>
          </div>
        )}

        {/* Number Properties */}
        {properties && (
          <div>
            <div className="text-sm font-medium theme-muted mb-2">Number Properties</div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {/* Type Properties */}
              {properties.isPrime && (
                <div className="px-2 py-1 rounded theme-chip">
                  <span className="font-semibold">Prime</span>
                </div>
              )}
              {properties.isSemiprime && (
                <div className="px-2 py-1 rounded theme-chip">
                  <span className="font-semibold">Semiprime</span>
                </div>
              )}
              {properties.isSquare && (
                <div className="px-2 py-1 rounded theme-chip">
                  <span className="font-semibold">Perfect Square</span>
                </div>
              )}
              {properties.isPerfectPower && (
                <div className="px-2 py-1 rounded theme-chip">
                  <span className="font-semibold">Perfect Power</span>
                </div>
              )}
              {properties.isEven ? (
                <div className="px-2 py-1 rounded theme-chip">
                  <span className="font-semibold">Even</span>
                </div>
              ) : (
                <div className="px-2 py-1 rounded theme-chip">
                  <span className="font-semibold">Odd</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Abundance Metrics */}
        {properties && (
          <div>
            <div className="text-sm font-medium theme-muted mb-2">Abundance Metrics</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="theme-muted">Abundance:</span>
                <span className="font-mono font-semibold">
                  {properties.abundance > 0 ? '+' : ''}{properties.abundance}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="theme-muted">Abundancy Index:</span>
                <span className="font-mono font-semibold">
                  {properties.abundancyIndex.toFixed(4)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="theme-muted">Divisor Count:</span>
                <span className="font-mono font-semibold">
                  {properties.divisorCount}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Flags */}
        {((flags && Object.keys(flags).length > 0) || isColossallyAbundant(value)) && (
          <div>
            <div className="text-sm font-medium theme-muted mb-2">Sequence Properties</div>
            <div className="flex flex-wrap gap-2">
              {((flags && flags.colossallyAbundant) || isColossallyAbundant(value)) && (
                <span className="px-2 py-1 rounded text-xs font-medium theme-badge-colossally-abundant">
                  Colossally Abundant
                </span>
              )}
              {flags && flags.perfect && (
                <span className="px-2 py-1 rounded text-xs font-medium theme-badge-perfect">
                  Perfect Number
                </span>
              )}
              {flags && flags.aspiring && (
                <span className="px-2 py-1 rounded text-xs font-medium theme-badge-aspiring">
                  Aspiring Number
                </span>
              )}
              {flags && flags.inCycle && !flags.perfect && (
                <span className="px-2 py-1 rounded text-xs font-medium theme-badge-cycle">
                  In Cycle
                </span>
              )}
              {flags && flags.terminal && (
                <span className="px-2 py-1 rounded text-xs font-medium theme-badge-terminal">
                  Terminal
                </span>
              )}
            </div>
          </div>
        )}

        {/* Proper Divisors */}
        {divisors.length > 0 && (
          <div>
            <div className="text-sm font-medium theme-muted mb-2">
              Proper Divisors ({divisors.length})
            </div>
            <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto theme-scrollbar">
              {divisors.map((d) => (
                <span
                  key={d}
                  className="px-2 py-1 rounded text-xs font-mono theme-chip"
                >
                  {d}
                </span>
              ))}
            </div>
            <div className="text-xs theme-muted mt-2">
              Sum: {divisors.reduce((a, b) => a + b, 0).toLocaleString()}
            </div>
          </div>
        )}

        {/* Edge Info */}
        {s !== undefined && s !== value && (
          <div className="pt-3 border-t theme-border">
            <div className="text-xs theme-muted">
              Edge: {value} → {s}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
