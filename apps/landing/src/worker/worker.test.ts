import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import { parsePassportPath } from '../lib/passportPath';
import worker from './index';

describe('parsePassportPath', () => {
  it('accepts whole numbers up to one billion', () => {
    expect(parsePassportPath('/n/220')).toEqual({ kind: 'number', n: 220 });
    expect(parsePassportPath('/n/1000000000')).toEqual({ kind: 'number', n: 1_000_000_000 });
  });

  it('redirects leading zeros and a trailing slash', () => {
    for (const path of ['/n/007', '/n/7/', '/n/07/']) {
      expect(parsePassportPath(path)).toEqual({ kind: 'redirect', to: '/n/7' });
    }
  });

  it('rejects everything else', () => {
    const paths = ['/n/', '/n/0', '/n/000', '/n/abc', '/n/1.5', '/n/-7', '/n/1e3', '/n/%37', '/n/7/8', '/n/99999999999'];
    for (const path of paths) expect(parsePassportPath(path)).toEqual({ kind: 'invalid' });
  });
});

describe('worker', () => {
  const headers = { 'x-frame-options': 'DENY', etag: '"file"' };
  const files: Record<string, string> = { '/shell': indexHtml, '/n/220': 'finished page of 220', '/404': 'Page not found' };
  const env = {
    ASSETS: {
      fetch: async (input: Request | URL) => {
        const file = files[new URL(input instanceof URL ? input : input.url).pathname];
        return file === undefined ? new Response('page of the number 404', { status: 404, headers }) : new Response(file, { headers });
      },
    },
  };
  const get = (path: string) => worker.fetch(new Request(`https://sequentyol.com${path}`), env);

  it('sends the finished page of an indexed number', async () => {
    const response = await get('/n/220?from=chat');
    expect(response.status).toBe(200);
    expect(response.headers.get('x-robots-tag')).toBeNull();
    expect(await response.text()).toBe('finished page of 220');
  });

  it('describes other numbers in the head and keeps them out of search engines', async () => {
    const response = await get('/n/1001');
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('etag')).toBeNull();
    const page = await response.text();
    expect(page).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(page).toContain('<link rel="canonical" href="https://sequentyol.com/n/1001" />');
  });

  it('redirects permanently and answers bad input with an uncached 404', async () => {
    const redirect = await get('/n/007?from=chat');
    expect([redirect.status, redirect.headers.get('location')]).toEqual([301, '/n/7?from=chat']);
    const missing = await get('/n/abc');
    expect([missing.status, missing.headers.get('cache-control')]).toEqual([404, 'no-store']);
    expect(await missing.text()).toBe('Page not found');
  });
});
