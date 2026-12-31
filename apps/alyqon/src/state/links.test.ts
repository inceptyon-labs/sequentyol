import { afterEach, describe, expect, it, vi } from 'vitest';
import { linkQuery, readLink } from './links';

const read = (search: string) => {
  vi.stubGlobal('window', { location: { search } });
  return readLink();
};

afterEach(() => vi.unstubAllGlobals());

describe('readLink', () => {
  it('opens a number in the graph or the climb', () => {
    expect(read('?n=276')).toEqual({ view: 'graph', n: 276, climb: null });
    expect(read('?climb=276')).toEqual({ view: 'climb', n: null, climb: 276n });
    expect(read(`?climb=1${'0'.repeat(50)}`).climb).toBe(10n ** 50n);
    expect(read('?view=friends').view).toBe('friends');
  });

  it('ignores malformed and out-of-range values', () => {
    const bad = ['', '?n=', '?n=0', '?n=-6', '?n=1e3', '?n=1000000000001', '?climb=x', '?climb=0', `?climb=${'9'.repeat(101)}`, '?view=x'];
    for (const search of bad) expect(read(search)).toEqual({ view: 'graph', n: null, climb: null });
  });
});

describe('linkQuery', () => {
  it('describes what is on screen', () => {
    expect(linkQuery({ view: 'graph', n: 276, climb: 6n })).toEqual({ n: 276 });
    expect(linkQuery({ view: 'climb', n: 276, climb: 6n })).toEqual({ climb: '6' });
    expect(linkQuery({ view: 'climb', n: 276, climb: null })).toEqual({ view: 'climb' });
    expect(linkQuery({ view: 'graph', n: 0, climb: null })).toEqual({ n: null });
  });
});
