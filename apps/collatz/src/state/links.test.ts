import { beforeEach, describe, expect, it, vi } from 'vitest';

const OLD_SAVE = {
  state: {
    viewMode: 'forward',
    chartMode: 'hailstone',
    highlightMode: 'peak',
    showRecordHolders: false,
    hailstoneScale: 'linear',
    treeDepth: 6,
    maxTreeDepth: 12,
    maxTreeNodes: 500,
    sidebarWidths: { left: 300, right: 260 },
  },
  version: 0,
};

/** Opens the app's state as a fresh page load would. */
async function visit(search: string, saved?: unknown) {
  vi.resetModules();
  const stored = new Map(saved === undefined ? [] : [['collatz:v1', JSON.stringify(saved)]]);
  vi.stubGlobal('window', { location: { search } });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
  const { openLink, queryFor, readLink } = await import('./links');
  const { useCollatzStore } = await import('./store');
  const link = readLink();
  openLink();
  const state = useCollatzStore.getState();
  return { link, state, query: queryFor(state), stored };
}

beforeEach(() => vi.unstubAllGlobals());

describe('links', () => {
  it('opens ?n= with that number computed and selected, whatever view was saved', async () => {
    const { state, query } = await visit('?n=97', OLD_SAVE);
    expect(state).toMatchObject({ view: 'graph', selectedNode: 97, currentSequence: { totalStoppingTime: 118 } });
    expect(query).toEqual({ n: 97 });
  });

  it('opens a race and skips values it cannot use', async () => {
    const { state, query } = await visit('?race=27,abc,97,0,97,-5,871,99999999999999999999,6,7,9');
    expect(state).toMatchObject({ view: 'hailstone', comparedNumbers: [27, 97, 871, 6, 7], selectedNode: 27, autoplayRace: true });
    expect(query).toEqual({ race: '27,97,871,6,7', n: null });
  });

  it('keeps a selected number that is not the first runner', async () => {
    const { state, query } = await visit('?race=27,97&n=97');
    expect(state).toMatchObject({ view: 'hailstone', selectedNode: 97 });
    expect(query).toEqual({ race: '27,97', n: 97 });
  });

  it('opens a rule with a negative offset', async () => {
    const { state, query } = await visit('?rule=3,-1');
    expect(state).toMatchObject({ view: 'rules', rule: { multiplier: 3, offset: -1 } });
    expect(query).toEqual({ rule: '3,-1' });
  });

  it('round-trips tree and coral links', async () => {
    expect((await visit('?tree=40')).query).toEqual({ tree: 40 });
    expect((await visit('?coral=3000,8.5,16')).query).toEqual({ coral: '3000,8.5,16' });
  });

  it('ignores malformed and out-of-range links', async () => {
    for (const search of ['?n=1.5', '?n=0', '?race=x', '?rule=4,1', '?rule=5', '?rule=5,2', '?rule=101,1', '?coral=10,8,16', '?coral=501,8,16', '?coral=3000,1.25,16', '?coral=3000,90,16']) {
      const { link, state } = await visit(search);
      expect(link, search).toEqual({ n: null, tree: null, race: [], rule: null, coral: null });
      expect(state.view, search).toBe('graph');
    }
  });
});

describe('saved state', () => {
  it('loads what older versions saved', async () => {
    const { state } = await visit('', OLD_SAVE);
    expect(state).toMatchObject({
      view: 'hailstone',
      highlightMode: 'peak',
      showRecordHolders: false,
      hailstoneScale: 'linear',
      treeDepth: 6,
      maxTreeNodes: 500,
      sidebarWidths: { left: 300, right: 260 },
    });
    const tree = await visit('', { ...OLD_SAVE, state: { ...OLD_SAVE.state, viewMode: 'tree' } });
    expect(tree.state.view).toBe('tree');
  });

  it('keeps the new views and survives an unknown one', async () => {
    expect((await visit('', { state: { view: 'coral' }, version: 0 })).state.view).toBe('coral');
    expect((await visit('', { state: { view: 'sphere' }, version: 0 })).state.view).toBe('graph');
  });
});
