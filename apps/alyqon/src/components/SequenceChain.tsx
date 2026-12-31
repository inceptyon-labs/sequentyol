/**
 * SequenceChain - renders a chain of values as arrow-separated chips
 */

interface SequenceChainProps {
  chain: readonly number[];
  cycle?: readonly number[] | null;
  reachabilityFilter?: number | null;
}

function chipClass(n: number, cycle: readonly number[] | null | undefined, filter: number | null | undefined): string {
  if (filter !== null && filter !== undefined && n === filter) return 'theme-chip theme-chip-reachable';
  if (cycle && cycle.includes(n)) return 'theme-chip theme-chip-cycle';
  if (n === 0) return 'theme-chip theme-chip-terminal';
  return 'theme-chip';
}

export function SequenceChain({ chain, cycle, reachabilityFilter }: SequenceChainProps) {
  return (
    <div className="flex flex-wrap gap-1 max-h-48 overflow-y-auto theme-scrollbar">
      {chain.map((n, idx) => (
        <span key={`${n}-${idx}`} className="flex items-center gap-1">
          <span className={`px-2 py-1 rounded tabular-nums text-xs ${chipClass(n, cycle, reachabilityFilter)}`}>
            {n.toLocaleString()}
          </span>
          {idx < chain.length - 1 && <span className="theme-muted text-xs">→</span>}
        </span>
      ))}
    </div>
  );
}
