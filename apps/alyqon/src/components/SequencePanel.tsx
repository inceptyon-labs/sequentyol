/**
 * SequencePanel - the last sequence, a highlighted path and the ones that did not finish
 */

import { useMemo, type ComponentProps } from 'react';
import { Badge, Button, NumberPageLink, Panel } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { analyzeSequence, MAX_PASSPORT, type SequenceOutcome } from '@sequentyol/math';
import { useOpenClimb } from '../hooks/useOpenClimb';
import { SequenceChain } from './SequenceChain';

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

const OUTCOME_LABEL: Record<SequenceOutcome, { label: string; variant: BadgeVariant }> = {
  perfect: { label: 'Perfect number', variant: 'perfect' },
  amicable: { label: 'Amicable pair', variant: 'amicable' },
  sociable: { label: 'Sociable loop', variant: 'sociable' },
  terminates: { label: 'Ends at 0', variant: 'terminal' },
  incomplete: { label: 'Not finished', variant: 'warning' },
};

const REASON_LABEL = {
  overflow: 'passed 10¹²',
  capped: 'step limit',
} as const;

export function SequencePanel() {
  const lastSequence = useStore((s) => s.lastSequence);
  const truncatedSequences = useStore((s) => s.truncatedSequences);
  const reachabilityFilter = useStore((s) => s.reachabilityFilter);
  const highlightedSequence = useStore((s) => s.highlightedSequence);

  const openClimb = useOpenClimb();

  const analysis = useMemo(() => (lastSequence ? analyzeSequence(lastSequence) : null), [lastSequence]);

  const first = lastSequence?.chain[0] ?? 1;
  // The last sequence already says that it did not finish.
  const unfinished = truncatedSequences.filter((entry) => entry.startValue !== lastSequence?.chain[0]);
  if (!lastSequence && !highlightedSequence && unfinished.length === 0) return null;

  return (
    <>
      {lastSequence && analysis && (
        <section aria-label="Last sequence" className="space-y-4 border-b border-theme-border p-4">
          <div className="space-y-2">
            <h2 className="break-all font-display text-4xl font-bold leading-none tabular-nums">{first.toLocaleString()}</h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Badge variant={OUTCOME_LABEL[analysis.outcome].variant}>{OUTCOME_LABEL[analysis.outcome].label}</Badge>
              <span className="text-sm tabular-nums theme-muted">{lastSequence.chain.length.toLocaleString()} numbers</span>
            </p>
            {first <= MAX_PASSPORT && <NumberPageLink n={first} />}
          </div>

          {(lastSequence.truncated || lastSequence.capped) && (
            <div className="space-y-2">
              <p className="text-sm theme-muted">
                {lastSequence.truncated ? 'The graph stops at 10¹².' : 'The graph stops at its step limit.'} Climb has no size limit.
              </p>
              <Button className="w-full" onClick={() => openClimb(first)}>
                Keep going in Climb
              </Button>
            </div>
          )}

          {lastSequence.cycle && lastSequence.cycle.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-sm theme-muted">The loop</h3>
              <SequenceChain
                chain={lastSequence.cycle.length > 1 ? [...lastSequence.cycle, lastSequence.cycle[0] ?? 0] : lastSequence.cycle}
                cycle={lastSequence.cycle}
              />
            </div>
          )}
          <div className="space-y-1.5">
            <h3 className="text-sm theme-muted">The whole sequence</h3>
            <SequenceChain chain={lastSequence.chain} cycle={lastSequence.cycle} reachabilityFilter={reachabilityFilter} />
          </div>
        </section>
      )}

      {highlightedSequence && (
        <Panel title="Highlighted path" storageKey="alyqon:highlightedPanelOpen" contentClassName="space-y-1.5">
          <p className="text-sm tabular-nums theme-muted">{highlightedSequence.length.toLocaleString()} numbers</p>
          <SequenceChain chain={highlightedSequence.chain} reachabilityFilter={reachabilityFilter} />
        </Panel>
      )}

      {unfinished.length > 0 && (
        <Panel title={lastSequence ? 'Also not finished' : 'Not finished'} description="They stop here before they end or loop" storageKey="alyqon:incompletePanelOpen">
          <ul className="max-h-64 space-y-1 overflow-y-auto theme-scrollbar">
            {unfinished.map((entry) => (
              <li key={entry.startValue} className="flex items-center gap-3 text-sm tabular-nums">
                <span className="font-semibold">{entry.startValue.toLocaleString()}</span>
                <span className="flex-1 theme-muted" title={`Last number: ${entry.lastValue.toLocaleString()}`}>
                  {REASON_LABEL[entry.reason]}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openClimb(entry.startValue)}
                  aria-label={`Climb on from ${entry.startValue.toLocaleString()}`}
                >
                  Climb
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
