import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
});

describe('computeRange', () => {
  it('keeps a number added to the graph while it runs, even one the race had already worked out', async () => {
    const { useCollatzStore } = await import('./store');
    const { setRace, computeRange, computeSequence } = useCollatzStore.getState();
    setRace([99999]);
    const range = computeRange(1, 5000);
    computeSequence(99999);
    await range;
    const { graph, selectedNode, isComputing } = useCollatzStore.getState();
    expect([graph.nodes.has(99999), graph.nodes.has(5000), selectedNode, isComputing]).toEqual([true, true, 99999, false]);
  });

  it('stays cleared, and a new range can start at once', async () => {
    const { useCollatzStore } = await import('./store');
    const { computeRange, clearGraph } = useCollatzStore.getState();
    const first = computeRange(4000, 5000);
    clearGraph();
    await Promise.all([first, computeRange(1, 10)]);
    const { graph, isComputing, rangeProgress } = useCollatzStore.getState();
    expect([graph.nodes.has(10), graph.nodes.has(4999), isComputing, rangeProgress]).toEqual([true, false, false, null]);
  });
});
