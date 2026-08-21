/**
 * Scrollable list of every value in a chain, with start, peak and 1 highlighted
 */

interface SequenceChainProps {
  readonly heading: string;
  readonly values: readonly number[];
  readonly peakIndex: number;
}

export function SequenceChain({ heading, values, peakIndex }: SequenceChainProps) {
  return (
    <div className="space-y-1">
      <div className="text-sm text-theme-muted">{heading}</div>
      <ol
        className="text-xs font-mono text-theme-text max-h-48 overflow-y-auto p-2 bg-theme-hover rounded theme-scrollbar leading-relaxed"
        aria-label={heading}
      >
        {values.map((n, i) => {
          const cls =
            i === 0
              ? 'text-theme-accent font-bold'
              : i === peakIndex
                ? 'text-theme-perfect font-bold'
                : n === 1
                  ? 'text-theme-cycle'
                  : '';
          return (
            <li key={i} className="inline">
              <span className={cls} title={i === peakIndex && i !== 0 ? 'Peak' : undefined}>
                {n.toLocaleString()}
              </span>
              {i < values.length - 1 && (
                <span className="text-theme-muted" aria-hidden="true">
                  {' → '}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
