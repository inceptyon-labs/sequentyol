/**
 * SequencePanel - longest / incomplete / highlighted / last sequence readouts
 */

import { useMemo, type ComponentProps } from 'react';
import { Badge, Button, Panel, ShareButton } from '@sequentyol/ui';
import { graphLink } from '../state/links';
import { useStore } from '../state/store';
import { analyzeSequence, type SequenceOutcome } from '@sequentyol/math';
import { useOpenClimb } from '../hooks/useOpenClimb';
import { SequenceChain } from './SequenceChain';

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>;

const OUTCOME_LABEL: Record<SequenceOutcome, { label: string; variant: BadgeVariant }> = {
  perfect: { label: '✨ Perfect (1-cycle)', variant: 'perfect' },
  amicable: { label: '💕 Amicable (2-cycle)', variant: 'amicable' },
  sociable: { label: '🔗 Sociable cycle', variant: 'sociable' },
  terminates: { label: '⚡ Terminates at 0', variant: 'terminal' },
  incomplete: { label: '⏸ Incomplete', variant: 'warning' },
};

const REASON_LABEL = {
  overflow: 'exceeded 10¹²',
  capped: 'hit step limit',
} as const;

function Stat({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm theme-muted">{label}</span>
      <span className={`font-mono font-semibold text-2xl ${className}`}>{value}</span>
    </div>
  );
}

export function SequencePanel() {
  const lastSequence = useStore((s) => s.lastSequence);
  const longestSequence = useStore((s) => s.longestSequence);
  const truncatedSequences = useStore((s) => s.truncatedSequences);
  const reachabilityFilter = useStore((s) => s.reachabilityFilter);
  const highlightedSequence = useStore((s) => s.highlightedSequence);

  const openClimb = useOpenClimb();

  const analysis = useMemo(() => (lastSequence ? analyzeSequence(lastSequence) : null), [lastSequence]);

  return (
    <div className="space-y-4 lg:space-y-6">
      {longestSequence && (
        <Panel title="Longest Sequence Found" storageKey="alyqon:longestPanelOpen" contentClassName="space-y-2">
          <Stat label="Start Value:" value={longestSequence.startValue.toLocaleString()} className="theme-primary" />
          <Stat label="Length:" value={longestSequence.length.toLocaleString()} />
        </Panel>
      )}

      {truncatedSequences.length > 0 && (
        <Panel
          title="⚠️ Incomplete sequences"
          description="Stopped before reaching a terminal or cycle"
          storageKey="alyqon:incompletePanelOpen"
        >
          <div className="space-y-2 max-h-64 overflow-y-auto theme-scrollbar">
            {truncatedSequences.map((entry) => (
              <div key={entry.startValue} className="px-3 py-2 rounded-lg theme-chip text-sm">
                <div className="flex justify-between items-center gap-2">
                  <span className="font-mono font-semibold theme-primary">{entry.startValue.toLocaleString()}</span>
                  <span className="text-xs theme-muted">{REASON_LABEL[entry.reason]} →</span>
                  <span className="font-mono text-xs theme-error">{entry.lastValue.toLocaleString()}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openClimb(entry.startValue)}
                    aria-label={`Climb on from ${entry.startValue.toLocaleString()}`}
                  >
                    Climb
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {!lastSequence && !highlightedSequence && (
        <Panel title="Sequence" defaultOpen>
          <p className="theme-muted text-sm">
            Enter a number and compute to see the aliquot sequence, or click a link to highlight a sequence path
          </p>
        </Panel>
      )}

      {highlightedSequence && (
        <Panel title="Highlighted Sequence" storageKey="alyqon:highlightedPanelOpen" contentClassName="space-y-4">
          <div>
            <div className="text-sm font-medium theme-muted mb-1">Sequence Length</div>
            <div className="text-2xl font-mono font-semibold">{highlightedSequence.length.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-sm font-medium theme-muted mb-2">Sequence Chain</div>
            <SequenceChain chain={highlightedSequence.chain} reachabilityFilter={reachabilityFilter} />
          </div>
        </Panel>
      )}

      {lastSequence && analysis && (
        <Panel title="Last Sequence Found" storageKey="alyqon:lastSequencePanelOpen" contentClassName="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-medium theme-muted mb-1">Sequence Length</div>
              <div className="text-2xl font-mono font-semibold">{lastSequence.chain.length.toLocaleString()}</div>
            </div>
            <Badge variant={OUTCOME_LABEL[analysis.outcome].variant}>{OUTCOME_LABEL[analysis.outcome].label}</Badge>
          </div>

          {lastSequence.cycle && lastSequence.cycle.length > 0 && (
            <div>
              <div className="text-sm font-medium theme-muted mb-2">Cycle Detected</div>
              <SequenceChain
                chain={lastSequence.cycle.length > 1 ? [...lastSequence.cycle, lastSequence.cycle[0] ?? 0] : lastSequence.cycle}
                cycle={lastSequence.cycle}
              />
            </div>
          )}

          {(lastSequence.truncated || lastSequence.capped) && (
            <div className="space-y-2">
              <p className="text-xs theme-warning">
                Stopped early: {lastSequence.truncated ? REASON_LABEL.overflow : REASON_LABEL.capped}.
              </p>
              <Button className="w-full" onClick={() => openClimb(lastSequence.chain[0] ?? 1)}>
                Keep going in Climb
              </Button>
            </div>
          )}

          <div>
            <div className="text-sm font-medium theme-muted mb-2">Sequence Chain</div>
            <SequenceChain chain={lastSequence.chain} cycle={lastSequence.cycle} reachabilityFilter={reachabilityFilter} />
          </div>
          <ShareButton url={graphLink(lastSequence.chain[0] ?? 1)} />
        </Panel>
      )}
    </div>
  );
}
