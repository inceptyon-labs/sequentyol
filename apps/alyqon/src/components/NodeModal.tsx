/**
 * NodeModal - Dialog with detailed information about the selected node
 */

import { useCallback, useEffect, useMemo, useRef, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { Badge, Button, NumberPageLink, ShareButton, useFocusTrap, useMotionReady, type BadgeVariant } from '@sequentyol/ui';
import { getNumberProperties, MAX_PASSPORT, primeFactorization, properDivisors } from '@sequentyol/math';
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

const FLAGS: ReadonlyArray<readonly [flag: 'aspiring' | 'amicable' | 'sociable' | 'terminal' | 'capped', label: string, variant: BadgeVariant]> = [
  ['aspiring', 'Leads to a perfect number', 'aspiring'],
  ['amicable', 'Amicable', 'amicable'],
  ['sociable', 'Sociable', 'sociable'],
  ['terminal', 'End of a sequence', 'terminal'],
  ['capped', 'Step limit reached', 'warning'],
];

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm theme-muted">{label}</dt>
      <dd className="text-2xl font-semibold leading-tight tabular-nums">{children}</dd>
    </div>
  );
}

export function NodeModal() {
  const selectedNode = useStore((s) => s.selectedNode);
  const modalOpen = useStore((s) => s.modalOpen);
  return <AnimatePresence>{modalOpen && selectedNode && <NodeDialog key="node" node={selectedNode} />}</AnimatePresence>;
}

function NodeDialog({ node }: { node: ANode }) {
  const closeModal = useStore((s) => s.closeModal);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openClimb = useOpenClimb();
  const ready = useMotionReady();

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
  const inOtherLoop = flags?.inCycle && !flags.perfect && !flags.amicable && !flags.sociable;

  const onBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) handleClose();
  };

  return (
    <m.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onBackdropClick}
      initial={ready ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <m.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="node-modal-title"
        className="max-h-[85vh] w-full max-w-xl space-y-5 overflow-y-auto rounded-xl p-5 shadow-2xl theme-panel theme-scrollbar sm:p-6"
        initial={ready ? { y: 16 } : false}
        animate={{ y: 0 }}
        exit={{ y: 16 }}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="node-modal-title" className="break-all font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">
            {value.toLocaleString()}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            className="-mr-2 -mt-1 rounded-lg px-3 py-1.5 text-sm font-medium theme-button-ghost"
            aria-label="Close dialog"
          >
            Close
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {classification && <Badge variant={CLASS_VARIANT[classification]}>{CLASS_LABELS[classification]}</Badge>}
          {properties?.isPrime && <Badge>Prime</Badge>}
          {properties?.isColossallyAbundant && <Badge variant="colossally-abundant">Colossally abundant</Badge>}
          {FLAGS.map(([flag, label, variant]) => flags?.[flag] && <Badge key={flag} variant={variant}>{label}</Badge>)}
          {inOtherLoop && <Badge variant="cycle">In a loop</Badge>}
        </div>

        {properties && (
          <dl className="flex flex-wrap gap-x-10 gap-y-4">
            {s !== undefined && <Fact label="next number">{s.toLocaleString()}</Fact>}
            <Fact label="abundance">
              {properties.abundance > 0 ? '+' : ''}
              {properties.abundance.toLocaleString()}
            </Fact>
            <Fact label="abundancy index">{properties.abundancyIndex.toFixed(4)}</Fact>
          </dl>
        )}

        {divisors.length > 0 && (
          <section>
            <h3 className="text-sm theme-muted">Add up its {divisors.length === 1 ? 'one divisor' : `${divisors.length.toLocaleString()} divisors`}</h3>
            <p className="mt-1 max-h-32 overflow-y-auto leading-relaxed tabular-nums theme-scrollbar">
              {divisors.map((n) => n.toLocaleString()).join(' + ')}{' '}
              <strong className="whitespace-nowrap">= {divisors.reduce((a, b) => a + b, 0).toLocaleString()}</strong>
            </p>
          </section>
        )}

        {primeFactors.length > 0 && (
          <section>
            <h3 className="text-sm theme-muted">Prime factors</h3>
            <p className="mt-1 tabular-nums">{primeFactors.map((n) => n.toLocaleString()).join(' × ')}</p>
          </section>
        )}

        {value > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => openClimb(value)}>
              Climb from here
            </Button>
            {value <= MAX_SEQUENCE_VALUE && <ShareButton url={graphLink(value)} />}
            {value <= MAX_PASSPORT && <NumberPageLink n={value} />}
          </div>
        )}
      </m.div>
    </m.div>
  );
}
