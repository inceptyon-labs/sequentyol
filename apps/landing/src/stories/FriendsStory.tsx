/**
 * Two numbers whose divisors add up to each other.
 */

import { useState } from 'react';
import { SegmentedControl } from '@sequentyol/ui';
import { properDivisors } from '@sequentyol/math';
import { formatNumber } from '../lib/format';
import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';

const PAIRS = { '220': 284, '1184': 1210, '2620': 2924 } as const;
type First = keyof typeof PAIRS;

const OPTIONS = (Object.keys(PAIRS) as First[]).map((value) => ({
  value,
  label: `${formatNumber(Number(value))} and ${formatNumber(PAIRS[value])}`,
}));

function Friend({ n, other }: { n: number; other: number }) {
  return (
    <div className="min-w-0">
      <p className="-ml-[0.05em] font-display text-[clamp(3.25rem,11vw,9rem)] font-bold leading-none tabular-nums theme-heading">{formatNumber(n)}</p>
      <p className="mt-4 text-lg leading-relaxed tabular-nums theme-muted sm:text-xl">
        {properDivisors(n).map(formatNumber).join(' + ')}{' '}
        <strong className="whitespace-nowrap text-theme-aliquot">= {formatNumber(other)}</strong>
      </p>
    </div>
  );
}

export function FriendsStory() {
  const [first, setFirst] = useState<First>('220');
  const a = Number(first);
  const b = PAIRS[first];

  return (
    <section aria-labelledby="friends-title" className="bg-theme-panel">
      <div className="page py-16 md:py-24">
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          <Friend n={a} other={b} />
          <Friend n={b} other={a} />
        </div>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-5 md:mt-14">
          <div>
            <h2 id="friends-title" className="title-2">
              Some numbers have a friend
            </h2>
            <p className="lead mt-2">Add up everything that divides one of them, except itself, and you get the other. Mathematicians call them amicable numbers.</p>
            <p className="mt-4">
              <a href="https://alyqon.sequentyol.com/?view=friends" className="font-medium theme-link">
                Search for more in Alyqon
              </a>
            </p>
            <p className="mt-2">
              <AppLink href={PAGES.families.path} className="font-medium theme-link">
                Perfect, amicable and sociable numbers explained
              </AppLink>
            </p>
          </div>
          <SegmentedControl label="Pair of friends" options={OPTIONS} value={first} onChange={setFirst} className="w-full max-w-md" />
        </div>
      </div>
    </section>
  );
}
