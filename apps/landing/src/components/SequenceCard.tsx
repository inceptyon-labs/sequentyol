/**
 * One sequence: its rule, its chart and how it ends.
 */

import { formatNumber } from '../lib/format';
import type { SequenceView } from '../lib/sequences';
import { SequenceChart } from './chart/SequenceChart';
import { useReveal } from './chart/useReveal';

const SEQUENCES = {
  collatz: {
    name: 'Collatz',
    rule: 'Even: halve it. Odd: multiply by 3 and add 1. Repeat.',
    app: 'Collatz',
    url: 'https://collatz.sequentyol.com/?n=',
  },
  aliquot: {
    name: 'Aliquot',
    rule: 'Add up all its divisors except the number itself. Repeat.',
    app: 'Alyqon',
    url: 'https://alyqon.sequentyol.com/?n=',
  },
} as const;

interface SequenceCardProps {
  view: SequenceView;
  /** Adds the written list of numbers under the chart */
  showList?: boolean;
  heading?: 'h2' | 'h3';
}

export function SequenceCard({ view, showList = false, heading: Heading = 'h2' }: SequenceCardProps) {
  const { name, rule, app, url } = SEQUENCES[view.kind];
  const progress = useReveal(`${view.kind}:${view.n}`, view.values.length);
  const n = formatNumber(view.n);

  return (
    <article className={`theme-panel rounded-xl p-3 sm:p-5 min-w-0 text-left series-${view.kind}`}>
      <Heading className="font-semibold theme-heading flex items-center gap-2">
        <span aria-hidden="true" className="w-4 h-1 rounded-full bg-[var(--series)]" />
        {name}
      </Heading>
      <p className="text-xs sm:text-sm theme-muted">{rule}</p>

      <SequenceChart
        view={view}
        label={`Values of the ${name} sequence of ${n}`}
        progress={progress}
        className="mt-1 sm:mt-3 h-24 sm:h-52"
      />

      <div className={`transition-opacity duration-300 ${progress < 1 ? 'opacity-0' : 'opacity-100'}`}>
        <p className="mt-1 sm:mt-2 sm:text-lg font-semibold theme-heading">{view.headline}</p>
        <p className="text-xs sm:text-sm theme-muted min-h-8 sm:min-h-5">
          {view.detail} {view.note}
        </p>
      </div>

      {showList && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer theme-primary w-fit">List the numbers</summary>
          <p className="mt-2 max-h-40 overflow-y-auto theme-scrollbar break-words tabular-nums">
            {view.chain.map(formatNumber).join(' → ')}
            {view.ending === 'end' ? '' : ' → …'}
          </p>
        </details>
      )}
      <a href={url + view.n} className="inline-block mt-1 sm:mt-2 text-sm font-medium theme-link">
        Open {n} in {app} →
      </a>
    </article>
  );
}
