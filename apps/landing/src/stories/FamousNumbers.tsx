import { PassportLink } from '../components/PassportLink';
import { formatNumber } from '../lib/format';
import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';

const NUMBERS: readonly (readonly [n: number, story: string])[] = [
  [6, 'The first perfect number: 1 + 2 + 3 = 6.'],
  [27, 'Climbs to 9,232 and takes 111 steps to reach 1.'],
  [97, 'Takes 118 steps, more than any other number under 100.'],
  [220, 'Half of the smallest amicable pair.'],
  [871, 'Takes 178 steps, more than any other number under 1,000.'],
  [6171, 'Takes 261 steps, more than any other number under 10,000.'],
  [8128, 'The fourth perfect number.'],
  [12496, 'The start of a loop of five numbers.'],
];

export function FamousNumbers() {
  return (
    <section aria-labelledby="famous-title" className="bg-theme-panel">
      <div className="page grid gap-x-12 gap-y-6 py-16 md:py-24 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div>
          <h2 id="famous-title" className="title-2">
            Every number up to a billion has a page
          </h2>
          <p className="mt-3 theme-muted sm:text-lg">Its factors, its divisors, its amicable partner and both of its sequences. Start with one of these.</p>
          <p className="mt-4">
            <AppLink href={PAGES.numbers.path} className="font-medium theme-link">
              See all numbers to 1,000
            </AppLink>
          </p>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {NUMBERS.map(([n, story]) => (
            <li key={n} className="border-b border-theme-border">
              <PassportLink n={n} className="group grid grid-cols-[6.5rem_1fr] items-baseline gap-4 py-4">
                <span className="font-display text-2xl font-bold tabular-nums theme-heading group-hover:text-theme-primary">{formatNumber(n)}</span>
                <span className="theme-muted [text-wrap:pretty]">{story}</span>
              </PassportLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
