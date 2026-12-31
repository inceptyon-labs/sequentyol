/**
 * Titles and descriptions, used by the worker for the HTML it sends and by the
 * browser when the page changes without a reload.
 */

import { formatFactors, formatNumber, plural } from './format';
import type { NumberFacts } from '@sequentyol/math';
import { isIndexed, passportHref, SITE_ORIGIN } from './passportPath';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly canonical: string;
  readonly robots: string;
}

/** Same text as index.html; worker.test.ts checks that they match. */
export const HOME_META: PageMeta = {
  title: 'Sequentyol - Interactive Mathematical Sequence Visualizations',
  description:
    'Explore beautiful interactive visualizations of mathematical sequences. Discover aliquot sums, Collatz conjecture, and more through engaging graph explorations.',
  canonical: `${SITE_ORIGIN}/`,
  robots: 'index, follow',
};

export const MISSING_META: PageMeta = {
  title: 'Page not found | Sequentyol',
  description: 'There is no number page at this address.',
  canonical: `${SITE_ORIGIN}/`,
  robots: 'noindex',
};

/** One sentence with the main facts, such as "220 = 2² × 5 × 11. It has 12 divisors…". */
function describeNumber(facts: NumberFacts): string {
  const n = formatNumber(facts.n);
  const collatz = `takes ${plural(facts.collatzSteps, 'Collatz step')} to reach 1`;
  if (facts.n === 1) return `1 has one divisor, itself, and ${collatz}.`;
  if (facts.isPrime) return `${n} is a prime number. It ${collatz}.`;
  const friend = facts.friend === null ? '' : `, is friends with ${formatNumber(facts.friend)}`;
  return (
    `${n} = ${formatFactors(facts.factors)}. It has ${plural(facts.divisorCount, 'divisor')}, ` +
    `is ${facts.classification}${friend} and ${collatz}.`
  );
}

export function passportMeta(facts: NumberFacts): PageMeta {
  return {
    title: `${formatNumber(facts.n)}: factors, divisors and sequences | Sequentyol`,
    description: describeNumber(facts),
    canonical: SITE_ORIGIN + passportHref(facts.n),
    robots: isIndexed(facts.n) ? 'index, follow' : 'noindex, nofollow',
  };
}

export function applyMeta(meta: PageMeta): void {
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  document.querySelector('meta[name="robots"]')?.setAttribute('content', meta.robots);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);
}
