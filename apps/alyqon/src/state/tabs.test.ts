import { beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'alyqon:v1';
const save = (...heads: number[]) =>
  JSON.stringify({ version: 2, heads, selectedSpecialCases: [], reachabilityFilter: null });

/** Opens the store as a page load would, with one other tab that can save. */
async function openTab(saved: string) {
  let stored = saved;
  const target = Object.assign(new EventTarget(), { location: { search: '' } });
  vi.stubGlobal('window', target);
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (key === KEY ? stored : null),
    setItem: (key: string, value: string) => {
      if (key === KEY) stored = value;
    },
    removeItem: () => undefined,
  });
  const { useStore } = await import('./store');
  await vi.waitFor(() => expect(useStore.getState().isComputing).toBe(false));
  return {
    store: useStore.getState,
    otherTabSaves: (value: string) => {
      stored = value;
      target.dispatchEvent(Object.assign(new Event('storage'), { key: KEY, newValue: value }));
    },
    leave: () => target.dispatchEvent(new Event('pagehide')),
    heads: () => (JSON.parse(stored) as { heads: unknown }).heads,
  };
}

beforeEach(() => vi.resetModules());

describe('two tabs', () => {
  it('keeps a number the other tab saved while a save was waiting here', async () => {
    const tab = await openTab(save(6));
    await tab.store().computeRange(12, 12);
    tab.otherTabSaves(save(6, 28));
    tab.leave();
    expect(tab.heads()).toEqual([6, 12, 28]);
  });

  it('writes an import even when it matches what this tab first loaded', async () => {
    const tab = await openTab(save(6));
    tab.leave();
    const file = tab.store().exportGraphData();
    tab.otherTabSaves(save(6, 28));
    expect(tab.store().importGraphData(file)).toBe(true);
    tab.leave();
    expect(tab.heads()).toEqual([6]);
  });
});
