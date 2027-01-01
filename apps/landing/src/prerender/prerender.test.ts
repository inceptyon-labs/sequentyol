import { describe, expect, it } from 'vitest';
import { getNumberFacts } from '@sequentyol/math';
import indexHtml from '../../index.html?raw';
import { HOME_META, passportMeta } from '../lib/meta';
import { PAGE_IDS, PAGES } from '../lib/pages';
import { indexedNumbers } from '../lib/siteLinks';
import { escapeHtml, withPassportHead } from './html';
import { prerender, renderRoute } from '.';

describe('head of a number page', () => {
  const page = withPassportHead(indexHtml, getNumberFacts(220));

  it('replaces every tag that described the home page', () => {
    expect(indexHtml).toContain(`<title>${HOME_META.title}</title>`);
    expect(indexHtml).toContain(`content="${HOME_META.description}"`);
    expect(page).not.toContain(HOME_META.title);
    expect(page).not.toContain(HOME_META.description);
    expect(page).toContain('<title>220 and 284: amicable numbers, factors and steps | Sequentyol</title>');
    expect(page).toContain('It is amicable with 284 and takes 114 Collatz steps to reach 1.');
  });

  it('writes valid JSON-LD, also for a peak past 2^53', () => {
    for (const n of [220, 319804831]) {
      const json = /ld\+json">([\s\S]*?)<\/script>/.exec(withPassportHead(indexHtml, getNumberFacts(n)))?.[1];
      const { '@graph': graph } = JSON.parse(json ?? '') as { '@graph': object[] };
      expect(graph[0]).toMatchObject({ '@type': 'WebPage', url: `https://sequentyol.com/n/${n}` });
    }
  });

  it('escapes text', () => {
    expect(escapeHtml(`<a b="c">'&`)).toBe('&lt;a b=&quot;c&quot;&gt;&#39;&amp;');
  });
});

describe('titles and descriptions', () => {
  const all = [...indexedNumbers().map((n) => passportMeta(getNumberFacts(n))), ...PAGE_IDS.map((id) => PAGES[id]), HOME_META];

  it('are different on every page and short enough for search results', () => {
    expect(new Set(all.map((meta) => meta.title)).size).toBe(all.length);
    expect(new Set(all.map((meta) => meta.description)).size).toBe(all.length);
    expect(all.filter((meta) => meta.title.length > 65 || meta.description.length > 165)).toEqual([]);
  });
});

describe('prerendered pages', () => {
  it('have the heading and the facts in the HTML', async () => {
    const html = await renderRoute({ view: 'number', n: 220 });
    expect(html).toMatch(/<h1[^>]*>220<\/h1>/);
    expect(html).toContain('220 = 2² × 5 × 11. It has 12 divisors, is amicable with 284');
    expect(await renderRoute({ view: 'number', n: 276 })).toContain('Nobody knows how this sequence ends.');
  });

  it('exist for the home page, the guides and every indexed number', async () => {
    const files = new Map<string, string>();
    for await (const [file, content] of prerender(indexHtml)) files.set(file, content);
    for (const file of ['index.html', 'n/1.html', 'n/1000.html', 'n/8128.html', ...PAGE_IDS.map((id) => `${PAGES[id].path.slice(1)}.html`)]) {
      expect(files.get(file)?.match(/<h1/g), file).toHaveLength(1);
    }
    expect(files.get('shell.html')).toContain('<div id="root"></div>');
    expect(files.get('sitemap-numbers.xml')?.match(/<loc>/g)).toHaveLength(indexedNumbers().length);
  }, 30_000);
});
