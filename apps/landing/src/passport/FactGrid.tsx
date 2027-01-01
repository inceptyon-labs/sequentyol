/**
 * Everything we know about one number, one tile per fact.
 */

import type { ReactNode } from 'react';
import { PassportLink } from '../components/PassportLink';
import { formatFactors, formatNumber, listDivisors } from '../lib/format';
import { MAX_PASSPORT, type NumberFacts } from '@sequentyol/math';

/** Enough for every number up to 1,000. */
const SHOWN_DIVISORS = 32;

const COMPARISONS = {
  deficient: 'less than',
  perfect: 'exactly',
  abundant: 'more than',
} as const;

function Fact({ label, value, children }: { label: string; value: ReactNode; children?: ReactNode }) {
  return (
    <div className="min-w-0 border-t border-theme-border pt-3">
      <dt className="text-sm theme-muted">{label}</dt>
      <dd className="mt-1">
        <span className="block text-xl sm:text-2xl font-semibold tabular-nums theme-heading break-words">{value}</span>
        {children && <span className="block mt-1 text-sm theme-muted break-words">{children}</span>}
      </dd>
    </div>
  );
}

/** The sum can be larger than the last number that has a page. */
function LinkedNumber({ n }: { n: number }) {
  return n < 1 || n > MAX_PASSPORT ? formatNumber(n) : <PassportLink n={n}>{formatNumber(n)}</PassportLink>;
}

function divisorText({ factors, divisorCount }: NumberFacts): string {
  const shown = listDivisors(factors).slice(0, SHOWN_DIVISORS).map(formatNumber).join(', ');
  const hidden = divisorCount - SHOWN_DIVISORS;
  return hidden > 0 ? `${shown} and ${formatNumber(hidden)} more` : shown;
}

export function FactGrid({ facts }: { facts: NumberFacts }) {
  const { n, factors, isPrime, aliquotSum, classification, friend, families } = facts;
  const name = formatNumber(n);
  let factorNote = 'The prime numbers that multiply to make it.';
  if (isPrime) factorNote = 'It is prime: only 1 and itself divide it.';
  if (n === 1) factorNote = '1 has no prime factors.';

  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-6 sm:gap-x-8 lg:grid-cols-3">
      <Fact label="Prime factors" value={n === 1 ? 'None' : formatFactors(factors)}>
        {factorNote}
      </Fact>
      <Fact label="Divisors" value={formatNumber(facts.divisorCount)}>
        {divisorText(facts)}
      </Fact>
      <Fact label="Sum of smaller divisors" value={<LinkedNumber n={aliquotSum} />}>
        {classification && `That is ${COMPARISONS[classification]} ${name}, so it is ${classification}.`}
      </Fact>
      <Fact label="Amicable partner" value={friend === null ? 'None' : <LinkedNumber n={friend} />}>
        {friend === null
          ? 'Two numbers are amicable when the smaller divisors of each add up to the other.'
          : `The smaller divisors of ${name} add up to ${formatNumber(friend)}, and the other way round.`}
      </Fact>
      <Fact label="Number families" value={families.length > 0 ? families.join(', ') : 'None'}>
        {families.length === 0 && 'Not a square, cube, Fibonacci number or other family we check.'}
      </Fact>
      <Fact label="In binary" value={<span className="tabular-nums break-all">{facts.binary}</span>}>
        The number written with only 0 and 1.
      </Fact>
    </dl>
  );
}
