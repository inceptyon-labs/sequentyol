/**
 * Shareable links. `?n=27` selects a number, `?race=27,97` opens a race,
 * `?rule=5,1` the rule lab, `?tree=27` a reverse tree and `?coral=5000,8.5,16`
 * a coral. The landing site links to `?n=`, so that one must keep working.
 */

import { readIntegerParam, replaceQuery } from '@sequentyol/ui';
import { isValidCollatzInput, isValidCoral, isValidRule, type CollatzRule, type CoralShape } from '../core';
import { useCollatzStore } from './store';
import { MAX_COMPARED, type CollatzState } from './types';

export interface Link {
  readonly n: number | null;
  readonly tree: number | null;
  readonly race: readonly number[];
  readonly rule: CollatzRule | null;
  readonly coral: CoralShape | null;
}

type Query = Readonly<Record<string, string | number | null>>;
type Linkable = Pick<CollatzState, 'view' | 'selectedNode' | 'treeRoot' | 'comparedNumbers' | 'rule' | 'coral'>;

const URL_DELAY_MS = 250;

function readNumbers(name: string, pattern: RegExp): number[] | null {
  const raw = new URLSearchParams(window.location.search).get(name);
  return raw !== null && pattern.test(raw) ? raw.split(',').map(Number) : null;
}

function readRace(): number[] {
  const raw = new URLSearchParams(window.location.search).get('race') ?? '';
  const numbers = raw.split(',').filter((part) => /^\d+$/.test(part)).map(Number);
  return [...new Set(numbers.filter(isValidCollatzInput))].slice(0, MAX_COMPARED);
}

export function readLink(): Link {
  const [multiplier = 0, offset = 0] = readNumbers('rule', /^\d+,-?\d+$/) ?? [];
  const [count = 0, even = 0, odd = 0] = readNumbers('coral', /^\d+(,\d+(\.\d+)?){2}$/) ?? [];
  return {
    n: readIntegerParam('n'),
    tree: readIntegerParam('tree'),
    race: readRace(),
    rule: isValidRule({ multiplier, offset }) ? { multiplier, offset } : null,
    coral: isValidCoral({ count, even, odd }) ? { count, even, odd } : null,
  };
}

/** The query that brings back what is on screen. */
export function queryFor({ view, selectedNode, treeRoot, comparedNumbers, rule, coral }: Linkable): Query {
  switch (view) {
    case 'graph':
      return { n: selectedNode };
    case 'tree':
      return { tree: treeRoot };
    case 'hailstone':
      return comparedNumbers.length === 0
        ? { race: selectedNode }
        : {
            race: comparedNumbers.join(','),
            // The first runner is selected when the link opens.
            n: selectedNode === comparedNumbers[0] ? null : selectedNode,
          };
    case 'rules':
      return { rule: `${rule.multiplier},${rule.offset}` };
    case 'coral':
      return { coral: `${coral.count},${coral.even},${coral.odd}` };
  }
}

/** Applies the page's link to the store. Call once, before the first render. */
export function openLink(): void {
  const { n, tree, race, rule, coral } = readLink();
  const store = useCollatzStore.getState();
  const [first, ...others] = race;

  const selected = n ?? first;
  if (selected !== undefined) store.computeSequence(selected);

  if (first !== undefined) {
    // A lone runner stays tied to the selection, as it was when the link was made.
    if (others.length > 0 || selected !== first) store.setRace(race);
    store.setView('hailstone');
    useCollatzStore.setState({ autoplayRace: others.length > 0 });
  } else if (rule) {
    store.setRule(rule);
    store.setView('rules');
  } else if (coral) {
    store.setCoral(coral);
    store.setView('coral');
  } else if (tree !== null) {
    store.buildTree(tree);
    store.setView('tree');
  } else if (n !== null) {
    store.setView('graph');
  }
}

/** The link to what is on screen now; the address bar itself runs slightly behind. */
export function shareUrl(): string {
  replaceQuery(queryFor(useCollatzStore.getState()));
  return window.location.href;
}

/** Keeps the address bar in step with the store. Browsers limit how often it may change. */
export function syncUrl(): () => void {
  let timer = 0;
  let shown = '';
  const update = () => {
    const query = queryFor(useCollatzStore.getState());
    const next = JSON.stringify(query);
    if (next === shown) return;
    shown = next;
    replaceQuery(query);
  };
  update();
  const unsubscribe = useCollatzStore.subscribe(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(update, URL_DELAY_MS);
  });
  return () => {
    window.clearTimeout(timer);
    unsubscribe();
  };
}
