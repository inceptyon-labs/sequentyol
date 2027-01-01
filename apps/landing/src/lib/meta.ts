/**
 * Titles and descriptions, used for the prerendered HTML, by the worker, and by
 * the browser when the page changes without a reload.
 */

import { formatFactors, formatNumber, listDivisors, plural } from './format';
import type { NumberFacts } from '@sequentyol/math';
import { PAGES, type PageId } from './pages';
import { isIndexed, LAST_INDEXED, passportHref, SITE_ORIGIN } from './passportPath';
import { UNSOLVED } from './sequences';

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly canonical: string;
  readonly robots: string;
}

/** Same text as index.html; worker.test.ts checks that they match. */
export const HOME_META: PageMeta = {
  title: 'Collatz and Aliquot Sequence Visualizer | Sequentyol',
  description:
    'Type a number to see its Collatz and aliquot sequences as charts. Guess the daily number, race numbers to 1, or look up factors and divisors. Free, no account.',
  canonical: `${SITE_ORIGIN}/`,
  robots: 'index, follow',
};

export const MISSING_META: PageMeta = {
  title: 'Page not found | Sequentyol',
  description: 'There is no number page at this address.',
  canonical: `${SITE_ORIGIN}/`,
  robots: 'noindex',
};

/** More divisors than this, or divisors of larger numbers, do not fit in a search result. */
const LISTED_DIVISORS = 12;

function describeDivisors({ n, factors, divisorCount }: NumberFacts): string {
  const name = formatNumber(n);
  if (divisorCount > LISTED_DIVISORS || n > LAST_INDEXED) return `${name} has ${plural(divisorCount, 'divisor')}.`;
  const list = listDivisors(factors).map(formatNumber);
  return `The ${plural(divisorCount, 'divisor')} of ${name} are ${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}.`;
}

function describeNumber(facts: NumberFacts): string {
  const n = formatNumber(facts.n);
  const steps = plural(facts.collatzSteps, 'Collatz step');
  if (facts.n === 1) {
    return `1 has one divisor, itself, and no prime factors. It is already at 1, so it takes ${steps}, and its aliquot sequence is 1 → 0.`;
  }
  if (facts.isPrime) {
    return `${n} is a prime number: its only divisors are 1 and ${n}. It takes ${steps} to reach 1, and its aliquot sequence is ${n} → 1 → 0.`;
  }
  const kind = facts.friend === null ? facts.classification : `amicable with ${formatNumber(facts.friend)}`;
  return `${describeDivisors(facts)} ${n} = ${formatFactors(facts.factors)}. It is ${kind} and takes ${steps} to reach 1.`;
}

/** The main facts in two sentences, for the top of a number page. */
export function passportSummary({ n, factors, isPrime, divisorCount, friend, classification, collatzSteps, collatzPeak }: NumberFacts): string {
  const name = formatNumber(n);
  const peak = collatzPeak === n ? `never goes above ${name}` : `peaks at ${formatNumber(collatzPeak)}`;
  const collatz = `takes ${plural(collatzSteps, 'Collatz step')} to reach 1 and ${peak}`;
  if (n === 1) return '1 has one divisor, itself. It is already at 1, so it takes 0 Collatz steps.';
  if (isPrime) return `${name} is a prime number. It ${collatz}.`;
  const kind = friend === null ? classification : `amicable with ${formatNumber(friend)}`;
  return `${name} = ${formatFactors(factors)}. It has ${plural(divisorCount, 'divisor')}, is ${kind}, ${collatz}.`;
}

function titleFor({ n, isPrime, friend, classification }: NumberFacts): string {
  const name = formatNumber(n);
  if (n === 1) return 'The number 1: its divisor and sequences';
  if (isPrime) return `${name} is prime: Collatz steps and aliquot sequence`;
  if (friend !== null) return `${name} and ${formatNumber(friend)}: amicable numbers, factors and steps`;
  if (classification === 'perfect') return `${name} is a perfect number: factors and steps`;
  if (UNSOLVED.some((start) => start === n)) return `${name}: the aliquot sequence nobody can finish`;
  return `${name}: factors, Collatz steps and aliquot sequence`;
}

export function passportMeta(facts: NumberFacts): PageMeta {
  return {
    title: `${titleFor(facts)} | Sequentyol`,
    description: describeNumber(facts),
    canonical: SITE_ORIGIN + passportHref(facts.n),
    robots: isIndexed(facts.n) ? 'index, follow' : 'noindex, nofollow',
  };
}

export function pageMeta(id: PageId): PageMeta {
  const { path, title, description } = PAGES[id];
  return { title, description, canonical: SITE_ORIGIN + path, robots: 'index, follow' };
}

export function applyMeta(meta: PageMeta): void {
  document.title = meta.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  document.querySelector('meta[name="robots"]')?.setAttribute('content', meta.robots);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);
}
