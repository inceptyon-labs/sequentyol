import type { SequenceView } from '../lib/sequences';
import { formatNumber } from '../lib/format';

export const SEQUENCES = {
  collatz: {
    name: 'Collatz',
    rule: 'Even: halve it. Odd: multiply by 3 and add 1. Repeat.',
    app: 'Collatz',
    url: 'https://collatz.sequentyol.com/?n=',
  },
  aliquot: {
    name: 'Aliquot',
    rule: 'Add up all its divisors except the number itself. Repeat.',
    app: 'Alyqon',
    url: 'https://alyqon.sequentyol.com/?n=',
  },
} as const;

/** The same sequence in its explorer. Climb has no size limit, so it takes over where the chart stops. */
export function explorerLink({ kind, n, ending }: SequenceView): { href: string; text: string } {
  const { app, url } = SEQUENCES[kind];
  if (kind === 'aliquot' && ending === 'cut') {
    return { href: `https://alyqon.sequentyol.com/?climb=${n}`, text: `Follow ${formatNumber(n)} further in ${app}` };
  }
  return { href: url + n, text: `Open ${formatNumber(n)} in ${app}` };
}
