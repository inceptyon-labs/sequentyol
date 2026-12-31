import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import { getNumberFacts } from '@sequentyol/math';
import { HOME_META } from '../lib/meta';
import { parsePassportPath } from '../lib/passportPath';
import { escapeHtml, renderPassportHtml } from './html';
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

describe('renderPassportHtml', () => {
  const page = renderPassportHtml(indexHtml, getNumberFacts(220));

  it('replaces every tag that described the home page', () => {
    expect(indexHtml).toContain(`<title>${HOME_META.title}</title>`);
    expect(indexHtml).toContain(`content="${HOME_META.description}"`);
    const head = page.replace(/<meta (name="keywords"|property="og:image:alt"|name="twitter:image:alt").*/g, '');
    expect(head).not.toContain(HOME_META.title);
    expect(head).not.toContain('Explore beautiful');
    expect(page.match(/https:\/\/sequentyol\.com\/n\/220"/g)).toHaveLength(4);
    expect(page).toContain('<title>220: factors, divisors and sequences | Sequentyol</title>');
    expect(page).toContain('220 = 2² × 5 × 11. It has 12 divisors, is abundant, is friends with 284');
  });

  it('writes valid JSON-LD, also for a peak past 2^53', () => {
    for (const n of [220, 319804831]) {
      const json = /ld\+json">([\s\S]*?)<\/script>/.exec(renderPassportHtml(indexHtml, getNumberFacts(n)))?.[1];
      expect(JSON.parse(json ?? '')).toMatchObject({ '@type': 'WebPage', url: `https://sequentyol.com/n/${n}` });
    }
  });

  it('escapes text', () => {
    expect(escapeHtml(`<a b="c">'&`)).toBe('&lt;a b=&quot;c&quot;&gt;&#39;&amp;');
  });
});

describe('worker', () => {
  const headers = { 'x-frame-options': 'DENY', link: '<https://sequentyol.com/>; rel="canonical"', etag: '"home"' };
  const env = {
    ASSETS: {
      fetch: async (input: Request | URL) => {
        const { pathname } = new URL(input instanceof URL ? input : input.url);
        return pathname === '/'
          ? new Response(indexHtml, { headers })
          : new Response('Page not found', { status: 404, headers });
      },
    },
  };
  const get = (path: string) => worker.fetch(new Request(`https://sequentyol.com${path}`), env);

  it('names one canonical address and keeps the security headers', async () => {
    const response = await get('/n/220?from=chat');
    expect(response.status).toBe(200);
    expect(response.headers.get('link')).toBe('<https://sequentyol.com/n/220>; rel="canonical"');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
    expect(response.headers.get('etag')).toBeNull();
  });

  it('keeps numbers past the indexed range out of search engines', async () => {
    expect((await get('/n/1000')).headers.get('x-robots-tag')).toBeNull();
    const response = await get('/n/1001');
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(await response.text()).toContain('<meta name="robots" content="noindex, nofollow" />');
  });

  it('redirects permanently and answers bad input with an uncached 404', async () => {
    const redirect = await get('/n/007?from=chat');
    expect([redirect.status, redirect.headers.get('location')]).toEqual([301, '/n/7?from=chat']);
    const missing = await get('/n/abc');
    expect([missing.status, missing.headers.get('cache-control'), missing.headers.get('link')]).toEqual([404, 'no-store', null]);
    expect(await missing.text()).toBe('Page not found');
  });
});
