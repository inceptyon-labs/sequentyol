/**
 * Scrollable list of every value in a chain, with the start and the peak in bold
 */

interface SequenceChainProps {
  readonly heading: string;
  readonly values: readonly number[];
  readonly peakIndex: number;
}

export function SequenceChain({ heading, values, peakIndex }: SequenceChainProps) {
  return (
    <div className="space-y-1.5">
      <div className="text-sm text-theme-muted">{heading}</div>
      <ol
        className="text-sm tabular-nums text-theme-text max-h-44 overflow-y-auto p-3 bg-theme-hover rounded-md theme-scrollbar leading-relaxed"
        aria-label={heading}
      >
        {values.map((n, i) => {
          const cls =
            i === 0
              ? 'font-bold'
              : i === peakIndex
                ? 'font-bold underline decoration-theme-perfect decoration-2 underline-offset-2'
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
