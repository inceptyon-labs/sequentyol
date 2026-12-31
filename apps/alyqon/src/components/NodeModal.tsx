/**
 * NodeModal - Dialog with detailed information about the selected node
 */

import { useCallback, useEffect, useMemo, useRef, type MouseEvent } from 'react';
import { Badge, Button, ShareButton, useFocusTrap } from '@sequentyol/ui';
import { getNumberProperties, primeFactorization, properDivisors } from '@sequentyol/math';
import { useOpenClimb } from '../hooks/useOpenClimb';
import { MAX_SEQUENCE_VALUE } from '../state/computeActions';
import { graphLink } from '../state/links';
import { useStore } from '../state/store';
import type { ANode } from '../core/graph';

const CLASS_LABELS = {
  deficient: 'Deficient',
  perfect: 'Perfect',
  abundant: 'Abundant',
} as const;

const CLASS_VARIANT = {
  deficient: 'default',
  perfect: 'perfect',
  abundant: 'abundant',
} as const;

function NumberChips({ values }: { values: readonly number[] }) {
  return (
    <>
      {values.map((n, idx) => (
        <span
          key={`${n}-${idx}`}
          className="px-2 py-0.5 rounded-md text-xs font-mono bg-theme-panel border border-theme-border"
        >
          {n.toLocaleString()}
        </span>
      ))}
    </>
  );
}

export function NodeModal() {
  const selectedNode = useStore((s) => s.selectedNode);
  const modalOpen = useStore((s) => s.modalOpen);
  return modalOpen && selectedNode ? <NodeDialog node={selectedNode} /> : null;
}

function NodeDialog({ node }: { node: ANode }) {
  const closeModal = useStore((s) => s.closeModal);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openClimb = useOpenClimb();

  const { value, s, class: classification, flags } = node;

  const handleClose = useCallback(() => closeModal(), [closeModal]);
  useFocusTrap(true, dialogRef, closeButtonRef, handleClose);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const divisors = useMemo(() => (value > 1 ? properDivisors(value) : []), [value]);
  const primeFactors = useMemo(() => (value > 1 ? primeFactorization(value) : []), [value]);
  const properties = useMemo(() => (value > 0 ? getNumberProperties(value) : null), [value]);

  const onBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-modal-title"
        className="theme-panel rounded-xl shadow-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto theme-scrollbar"
      >
        <div className="sticky top-0 theme-panel border-b theme-border px-4 py-3 flex items-center justify-between">
          <h2 id="node-modal-title" className="text-lg font-bold theme-heading">
            Number Analysis
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-theme-hover transition-colors focus:outline-none focus:ring-2 theme-primary"
            aria-label="Close dialog"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="text-center">
            <div className="text-3xl font-mono font-bold theme-primary mb-1">{value.toLocaleString()}</div>
            {s !== undefined && (
              <div className="text-sm theme-muted">
                s(n) = <span className="font-mono font-semibold">{s.toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {classification && <Badge variant={CLASS_VARIANT[classification]}>{CLASS_LABELS[classification]}</Badge>}
            {properties?.isPrime && <Badge variant="primary">Prime</Badge>}
            {properties?.isColossallyAbundant && <Badge variant="colossally-abundant">Colossally Abundant</Badge>}
          </div>

          {value > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              <Button size="sm" variant="secondary" onClick={() => openClimb(value)}>
                Climb from here
              </Button>
              {value <= MAX_SEQUENCE_VALUE && <ShareButton url={graphLink(value)} />}
            </div>
          )}

          {properties && (
            <section>
              <h3 className="text-sm font-bold theme-heading mb-2">Abundance Metrics</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="px-3 py-2 rounded-lg theme-chip">
                  <div className="text-xs theme-muted mb-0.5">Abundance</div>
                  <div className="text-base font-mono font-semibold">
                    {properties.abundance > 0 ? '+' : ''}
                    {properties.abundance.toLocaleString()}
                  </div>
                </div>
                <div className="px-3 py-2 rounded-lg theme-chip">
                  <div className="text-xs theme-muted mb-0.5">Abundancy Index</div>
                  <div className="text-base font-mono font-semibold">{properties.abundancyIndex.toFixed(4)}</div>
                </div>
              </div>
            </section>
          )}

          {flags && Object.keys(flags).length > 0 && (
            <section>
              <h3 className="text-sm font-bold theme-heading mb-2">Sequence Properties</h3>
              <div className="flex flex-wrap gap-2">
                {flags.perfect && <Badge variant="perfect">✨ Perfect Number</Badge>}
                {flags.aspiring && <Badge variant="aspiring">⭐ Aspiring Number</Badge>}
                {flags.amicable && <Badge variant="amicable">💕 Amicable Number</Badge>}
                {flags.sociable && <Badge variant="sociable">🔗 Sociable Number</Badge>}
                {flags.inCycle && !flags.perfect && !flags.amicable && !flags.sociable && (
                  <Badge variant="cycle">In Cycle</Badge>
                )}
                {flags.terminal && <Badge variant="terminal">Terminal</Badge>}
                {flags.capped && <Badge variant="warning">Step limit reached</Badge>}
              </div>
            </section>
          )}

          {primeFactors.length > 0 && (
            <section>
              <h3 className="text-sm font-bold theme-heading mb-2">Prime Factors</h3>
              <div className="flex flex-wrap gap-1.5 p-2 rounded-lg theme-chip">
                <NumberChips values={primeFactors} />
              </div>
            </section>
          )}

          {divisors.length > 0 && (
            <section>
              <h3 className="text-sm font-bold theme-heading mb-2">Proper Divisors ({divisors.length})</h3>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto theme-scrollbar p-2 rounded-lg theme-chip">
                <NumberChips values={divisors} />
              </div>
              <div className="text-xs theme-muted mt-1.5 text-center">
                Sum of divisors: {divisors.reduce((a, b) => a + b, 0).toLocaleString()}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
