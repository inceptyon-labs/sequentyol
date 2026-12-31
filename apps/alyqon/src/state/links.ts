/**
 * Shareable links: ?n=276 opens a number in the graph, ?climb=276 climbs from it.
 */

import { readIntegerParam } from '@sequentyol/ui';
import { parseStart } from '../utils/bigFormat';
import { MAX_SEQUENCE_VALUE } from './computeActions';

export type View = 'graph' | 'climb' | 'friends';

export interface AppLink {
  readonly view: View;
  readonly n: number | null;
  readonly climb: bigint | null;
}

export type LinkQuery = Readonly<Record<string, string | number | null>>;

export function readLink(): AppLink {
  const params = new URLSearchParams(window.location.search);
  const climb = parseStart(params.get('climb') ?? '');
  if (climb !== null) return { view: 'climb', n: null, climb };
  const n = readIntegerParam('n', MAX_SEQUENCE_VALUE);
  if (n !== null) return { view: 'graph', n, climb: null };
  const view = params.get('view');
  return { view: view === 'climb' || view === 'friends' ? view : 'graph', n: null, climb: null };
}

/** The query string for what is on screen; the inverse of readLink. */
export function linkQuery({ view, n, climb }: AppLink): LinkQuery {
  if (view === 'friends') return { view };
  if (view === 'climb') return climb === null ? { view } : { climb: climb.toString() };
  return { n: n !== null && n >= 1 && n <= MAX_SEQUENCE_VALUE ? n : null };
}

export function graphLink(n: number): string {
  return `${window.location.origin}${window.location.pathname}?n=${n}`;
}
