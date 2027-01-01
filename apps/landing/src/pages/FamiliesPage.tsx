/**
 * Numbers whose divisors lead back to themselves: alone, in pairs and in longer loops.
 */

import { findAliquotCycles, properDivisors } from '@sequentyol/math';
import { PassportLink } from '../components/PassportLink';
import { formatNumber } from '../lib/format';
import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';
import { aliquotView } from '../lib/sequences';
import { FactTable, Guide, GuideSection, Text } from './Guide';

const LIMIT = 20_000;
const PAIRS = findAliquotCycles(LIMIT).filter((cycle) => cycle.length === 2);
const PERFECT = [6, 28, 496, 8128] as const;
const LOOPS = [12496, 14316].map((n) => aliquotView(n).chain);

const sumOf = (n: number) => properDivisors(n).map(formatNumber).join(' + ');

function Sum({ n, equals }: { n: number; equals: number }) {
  return (
    <li className="border-t border-theme-border py-3 leading-relaxed tabular-nums">
      <PassportLink n={n} className="font-semibold theme-link">
        {formatNumber(n)}
      </PassportLink>
      <span className="theme-muted">: {sumOf(n)} </span>
      <strong className="whitespace-nowrap">= {formatNumber(equals)}</strong>
    </li>
  );
}

export default function FamiliesPage() {
  return (
    <Guide
      title="Perfect, amicable and sociable numbers"
      lead="Add up every divisor of a number except the number itself. If you get the same number back, it is perfect. If two numbers give each other, they are amicable. If it takes more numbers to get back to the start, they are sociable."
    >
      <GuideSection title="Perfect numbers">
        <Text>The divisors of 6, without 6 itself, are 1, 2 and 3. They add up to 6. These are the first four perfect numbers:</Text>
        <ul className="mt-6 max-w-[44rem]">
          {PERFECT.map((n) => (
            <Sum key={n} n={n} equals={n} />
          ))}
        </ul>
        <Text>
          The fifth is <PassportLink n={33550336}>33,550,336</PassportLink>. At the end of 2026 people knew 52 of them, all
          even. Euclid showed that 2<sup>p−1</sup> × (2<sup>p</sup> − 1) is perfect whenever 2<sup>p</sup> − 1 is prime, and
          Euler proved that every even perfect number has this form. Nobody has found an odd one or proved that there are
          none.
        </Text>
      </GuideSection>

      <GuideSection title="Amicable numbers">
        <Text>The smallest pair is 220 and 284:</Text>
        <ul className="mt-6 max-w-[44rem]">
          <Sum n={220} equals={284} />
          <Sum n={284} equals={220} />
        </ul>
        <FactTable
          caption={`Every pair whose numbers are both below ${formatNumber(LIMIT)}`}
          columns={['Smaller', 'Larger']}
          rows={PAIRS.map((pair) => pair.map((n) => <PassportLink key={n} n={n}>{formatNumber(n)}</PassportLink>))}
        />
        <Text>
          Earlier mathematicians missed the second pair, 1,184 and 1,210. It was found in 1866 or 1867 by Nicolò Paganini, who
          was 16 years old. He is not the violinist.
        </Text>
      </GuideSection>

      <GuideSection title="Sociable numbers">
        <Text>
          Sociable numbers need more than two steps to get back to where they started. Paul Poulet published the first two
          loops in 1918. One has 5 numbers and the other has 28.
        </Text>
        {LOOPS.map((loop) => (
          <div key={loop[0]} className="mt-6 max-w-[44rem] border-t border-theme-border pt-3">
            <h3 className="font-semibold theme-heading">The loop of {loop.length}</h3>
            <p className="mt-1 leading-relaxed tabular-nums theme-muted">
              {loop.map(formatNumber).join(' → ')} → {formatNumber(loop[0] ?? 0)}
            </p>
          </div>
        ))}
      </GuideSection>

      <GuideSection title="Find them yourself">
        <Text>
          <a href="https://alyqon.sequentyol.com/?view=friends" className="theme-link">
            Alyqon can search every number up to 10 million
          </a>{' '}
          and keeps the perfect, amicable and sociable ones it finds. Most numbers belong to none of these groups. Their
          sequences end at 0, or they are{' '}
          <AppLink href={PAGES.unsolved.path} className="theme-link">
            unsolved, like 276
          </AppLink>
          .
        </Text>
      </GuideSection>

      <GuideSection title="Sources">
        <ul className="mt-4 list-disc space-y-1 pl-5">
          <li>
            <a href="https://www.mersenne.org/primes/" className="theme-link">
              GIMPS list of Mersenne primes
            </a>
            , one for each known perfect number
          </li>
          <li>
            <a href="https://mathworld.wolfram.com/AmicablePair.html" className="theme-link">
              MathWorld on amicable pairs
            </a>
          </li>
          <li>
            <a href="https://en.wikipedia.org/wiki/Sociable_number" className="theme-link">
              Wikipedia on sociable numbers
            </a>
          </li>
        </ul>
        <p className="mt-4 text-sm theme-muted">The sums, pairs and loops on this page are worked out by the same code as the rest of the site.</p>
      </GuideSection>
    </Guide>
  );
}
