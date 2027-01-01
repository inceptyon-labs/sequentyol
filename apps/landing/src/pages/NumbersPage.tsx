/**
 * Links to every indexed number page, with the unusual numbers first.
 */

import { isPeakRecord, isPrime, isStoppingTimeRecord } from '@sequentyol/math';
import { PassportLink } from '../components/PassportLink';
import { formatNumber } from '../lib/format';
import { LAST_INDEXED } from '../lib/passportPath';
import { JOINS_UNSOLVED, UNSOLVED } from '../lib/sequences';
import { NumberSearch } from '../passport/NumberSearch';
import { Guide, GuideSection } from './Guide';

const BLOCK = 100;
const ALL = Array.from({ length: LAST_INDEXED }, (_, i) => i + 1);
const BLOCKS = Array.from({ length: LAST_INDEXED / BLOCK }, (_, i) => ALL.slice(i * BLOCK, (i + 1) * BLOCK));

const GROUPS: readonly (readonly [name: string, about: string, numbers: readonly number[]])[] = [
  ['Perfect', 'The smaller divisors add up to the number itself.', [6, 28, 496, 8128]],
  ['Amicable', 'Pairs whose smaller divisors add up to each other.', [220, 284, 1184, 1210, 2620, 2924]],
  ['Sociable', 'The starts of loops of 5 and 28 numbers.', [12496, 14316]],
  ['Unsolved', 'Nobody knows how their aliquot sequences end.', [...UNSOLVED, ...JOINS_UNSOLVED].sort((a, b) => a - b)],
  ['Collatz step records', 'More steps to reach 1 than any smaller number.', [...ALL.slice(1).filter(isStoppingTimeRecord), 6171]],
  ['Collatz height records', 'Climbs higher than any smaller number.', ALL.slice(1).filter(isPeakRecord)],
];

export default function NumbersPage() {
  return (
    <Guide
      title="Every number from 1 to 1,000"
      lead="Each number has a page with its factors, its divisors, its Collatz steps and its aliquot sequence. Pick one below, or look up any number to a billion."
    >
      <div className="mt-6 flex max-w-md">
        <NumberSearch />
      </div>

      <GuideSection title="Numbers worth a look">
        <dl className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-2">
          {GROUPS.map(([name, about, numbers]) => (
            <div key={name} className="border-t border-theme-border pt-3">
              <dt>
                <span className="font-semibold theme-heading">{name}</span>
                <span className="block text-sm theme-muted">{about}</span>
              </dt>
              <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-lg tabular-nums">
                {numbers.map((n) => (
                  <PassportLink key={n} n={n}>
                    {formatNumber(n)}
                  </PassportLink>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </GuideSection>

      <GuideSection title="All of them">
        <p className="mt-2 theme-muted">Primes are bold.</p>
        {BLOCKS.map((numbers) => {
          const title = `${formatNumber(numbers[0] ?? 0)} to ${formatNumber(numbers[BLOCK - 1] ?? 0)}`;
          return (
            <section key={title} aria-label={title} className="mt-8">
              <h3 className="font-semibold theme-heading">{title}</h3>
              <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] tabular-nums">
                {numbers.map((n) => (
                  <li key={n}>
                    <PassportLink
                      n={n}
                      className={`block rounded py-1.5 text-center hover:bg-theme-hover hover:text-theme-primary ${
                        isPrime(n) ? 'font-bold theme-heading' : 'theme-muted'
                      }`}
                    >
                      {formatNumber(n)}
                    </PassportLink>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </GuideSection>
    </Guide>
  );
}
