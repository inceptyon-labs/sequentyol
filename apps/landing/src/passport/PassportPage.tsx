/**
 * The page at /n/220: facts, both sequences, and ways to reach other numbers.
 */

import { useMemo, type CSSProperties } from 'react';
import { Badge, ShareButton } from '@sequentyol/ui';
import { PassportLink } from '../components/PassportLink';
import { SequenceCard } from '../components/SequenceCard';
import { formatNumber } from '../lib/format';
import { getNumberFacts, MAX_PASSPORT, type NumberFacts } from '@sequentyol/math';
import { passportSummary } from '../lib/meta';
import { aliquotView, collatzView } from '../lib/sequences';
import { FactGrid } from './FactGrid';
import { NumberSearch } from './NumberSearch';

function labels({ n, isPrime, classification, friend, isStepsRecord, isPeakRecord }: NumberFacts): string[] {
  const found: string[] = [];
  if (isPrime) found.push('Prime');
  if (classification) found.push(classification.charAt(0).toUpperCase() + classification.slice(1));
  if (friend !== null) found.push(`Amicable with ${formatNumber(friend)}`);
  if (n > 1 && isStepsRecord) found.push('Record number of Collatz steps');
  if (n > 1 && isPeakRecord) found.push('Record Collatz height');
  return found;
}

function Neighbour({ n, arrow }: { n: number; arrow: 'left' | 'right' }) {
  if (n < 1 || n > MAX_PASSPORT) return <span />;
  const name = formatNumber(n);
  return (
    <PassportLink
      n={n}
      aria-label={`${arrow === 'left' ? 'Previous' : 'Next'} number, ${name}`}
      className={`theme-button-secondary rounded-lg px-3 py-2 text-sm sm:text-base font-medium tabular-nums w-fit ${
        arrow === 'right' ? 'justify-self-end md:order-3' : 'md:order-1'
      }`}
    >
      {arrow === 'left' ? `← ${name}` : `${name} →`}
    </PassportLink>
  );
}

export default function PassportPage({ n }: { n: number }) {
  const facts = useMemo(() => getNumberFacts(n), [n]);
  const collatz = useMemo(() => collatzView(facts), [facts]);
  const aliquot = useMemo(() => aliquotView(n), [n]);
  const name = formatNumber(n);

  return (
    <div className="page py-5 md:py-8 flex flex-col gap-6 md:gap-8">
      <div className="flex items-start justify-between gap-2">
        <NumberSearch />
        <ShareButton size="md" className="whitespace-nowrap" label="Copy link" title={`Facts about ${name}`} />
      </div>

      <div>
        <div className="grid grid-cols-2 items-center gap-y-4 md:grid-cols-[1fr_auto_1fr]">
          <h1
            tabIndex={-1}
            className="page-number col-span-2 focus:outline-none md:order-2 md:col-span-1"
            style={{ '--digits': name.length } as CSSProperties}
          >
            {name}
          </h1>
          <nav aria-label="Neighboring numbers" className="contents">
            <Neighbour n={n - 1} arrow="left" />
            <Neighbour n={n + 1} arrow="right" />
          </nav>
        </div>
        <p className="lead mx-auto mt-4 text-center md:mt-6">{passportSummary(facts)}</p>
        <ul aria-label="Kinds of number" className="mt-4 md:mt-6 flex flex-wrap justify-center gap-2">
          {labels(facts).map((label) => (
            <li key={label}>
              <Badge className="px-3 py-1 text-sm">{label}</Badge>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-3 md:gap-6 md:grid-cols-2">
        <SequenceCard key={`collatz-${n}`} view={collatz} showList />
        <SequenceCard key={`aliquot-${n}`} view={aliquot} showList />
      </div>
      <FactGrid facts={facts} />
    </div>
  );
}
