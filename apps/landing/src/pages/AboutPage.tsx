/**
 * Who makes the site, how the numbers are worked out and where the limits are.
 */

import { MAX_PASSPORT, RECORDS_VERIFIED_UP_TO } from '@sequentyol/math';
import { formatNumber } from '../lib/format';
import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';
import { Guide, GuideSection, Text } from './Guide';

const REPOSITORY = 'https://github.com/inceptyon-labs/sequentyol';

export default function AboutPage() {
  return (
    <Guide
      title="About Sequentyol"
      lead="Sequentyol shows what happens when you follow a simple rule from number to number. It is free, has no accounts, and keeps working offline after your first visit."
    >
      <GuideSection title="What is here">
        <ul className="mt-4 max-w-[44rem] list-disc space-y-2 pl-5 sm:text-lg">
          <li>
            <a href="https://collatz.sequentyol.com/" className="theme-link">
              Collatz
            </a>{' '}
            is about one rule: halve even numbers, and multiply odd numbers by 3 and add 1.
          </li>
          <li>
            <a href="https://alyqon.sequentyol.com/" className="theme-link">
              Alyqon
            </a>{' '}
            is about aliquot sequences: add up a number’s divisors, except the number itself, and repeat.
          </li>
          <li>
            <AppLink href={PAGES.numbers.path} className="theme-link">
              Number pages
            </AppLink>{' '}
            give the facts about one number, up to {formatNumber(MAX_PASSPORT)}.
          </li>
          <li>
            <AppLink href="/#daily" className="theme-link">
              The daily number
            </AppLink>{' '}
            is a guessing game. Everyone gets the same number each day.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="Who makes it">
        <Text>
          Sequentyol is made by{' '}
          <a href="https://inceptyon.io/" className="theme-link">
            Inceptyon Labs
          </a>
          , an independent software studio in Tampa, Florida. The{' '}
          <a href={REPOSITORY} className="theme-link">
            code is public on GitHub
          </a>
          .
        </Text>
      </GuideSection>

      <GuideSection title="How the numbers are worked out">
        <Text>
          Every factor, sum and sequence is calculated, either in your browser or once when the page is made. The code has
          automatic tests that compare the results with known values. Only the step counts that other people have reached for{' '}
          <AppLink href={PAGES.unsolved.path} className="theme-link">
            276 and the other unsolved numbers
          </AppLink>{' '}
          come from elsewhere, from FactorDB.
        </Text>
        <Text>
          The Collatz records up to {formatNumber(RECORDS_VERIFIED_UP_TO)} were found by trying every number. They are the same
          lists as{' '}
          <a href="https://oeis.org/A006877" className="theme-link">
            A006877
          </a>{' '}
          and{' '}
          <a href="https://oeis.org/A006884" className="theme-link">
            A006884
          </a>{' '}
          in the On-Line Encyclopedia of Integer Sequences.
        </Text>
      </GuideSection>

      <GuideSection title="Limits">
        <ul className="mt-4 max-w-[44rem] list-disc space-y-2 pl-5 sm:text-lg">
          <li>Number pages go up to {formatNumber(MAX_PASSPORT)}.</li>
          <li>Aliquot charts stop when a number passes 1 trillion. The Climb view in Alyqon goes on from there.</li>
          <li>A chart that stops early says so. It does not mean that the sequence ends there.</li>
        </ul>
      </GuideSection>

      <GuideSection title="Found a mistake?">
        <Text>
          Write to{' '}
          <a href="mailto:hello@inceptyon.io" className="theme-link">
            hello@inceptyon.io
          </a>{' '}
          or{' '}
          <a href={`${REPOSITORY}/issues`} className="theme-link">
            open an issue on GitHub
          </a>
          . Please include the number and what you expected.
        </Text>
      </GuideSection>
    </Guide>
  );
}
