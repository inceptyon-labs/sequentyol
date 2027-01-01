/**
 * The pages that are not about one number: their addresses and what search
 * results say about them. The components are in src/pages/.
 */

export type PageId = 'numbers' | 'unsolved' | 'families' | 'coral' | 'about';

interface PageInfo {
  readonly path: string;
  /** Text of links to the page */
  readonly name: string;
  readonly title: string;
  readonly description: string;
  /** What the page is about, for structured data */
  readonly topic?: { readonly name: string; readonly sameAs: string };
}

export const PAGES: Readonly<Record<PageId, PageInfo>> = {
  numbers: {
    path: '/numbers',
    name: 'All numbers to 1,000',
    title: 'Every number from 1 to 1,000 | Sequentyol',
    description:
      'Pick a number from 1 to 1,000 and see its factors, Collatz steps and aliquot sequence. Primes, perfect numbers and record holders are marked.',
  },
  unsolved: {
    path: '/unsolved-aliquot-sequences',
    name: '276 and the other unsolved numbers',
    title: '276 and the other unsolved aliquot sequences | Sequentyol',
    description:
      'Nobody knows how the aliquot sequence of 276 ends. The same goes for 552, 564, 660 and 966. See all five climb past 1 trillion, and follow them further.',
    topic: { name: 'Aliquot sequence', sameAs: 'https://en.wikipedia.org/wiki/Aliquot_sequence' },
  },
  families: {
    path: '/perfect-amicable-sociable-numbers',
    name: 'Perfect, amicable and sociable numbers',
    title: 'Perfect, amicable and sociable numbers | Sequentyol',
    description:
      'A perfect number equals the sum of its smaller divisors. An amicable pair add up to each other. Sociable numbers go round in a longer loop. With lists.',
    topic: { name: 'Amicable numbers', sameAs: 'https://en.wikipedia.org/wiki/Amicable_numbers' },
  },
  coral: {
    path: '/collatz-coral',
    name: 'How the Collatz coral is drawn',
    title: 'How the Collatz coral is drawn, and make your own | Sequentyol',
    description:
      'Thousands of Collatz paths, each bending one way for even numbers and the other way for odd ones, grow into a coral. See how it works and draw your own.',
    topic: { name: 'Collatz conjecture', sameAs: 'https://en.wikipedia.org/wiki/Collatz_conjecture' },
  },
  about: {
    path: '/about',
    name: 'About',
    title: 'About Sequentyol',
    description:
      'Who makes Sequentyol, how the numbers are worked out and checked, where the limits are, and how to report a mistake.',
  },
};

export const PAGE_IDS = Object.keys(PAGES) as PageId[];

export const pageAt = (pathname: string): PageId | undefined =>
  PAGE_IDS.find((id) => PAGES[id].path === pathname.replace(/\/$/, ''));
