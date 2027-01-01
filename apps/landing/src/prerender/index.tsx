/**
 * Writes the site's pages as HTML during the build, so they can be read without
 * JavaScript. vite-prerender.ts runs this and saves the files.
 */

import { StrictMode } from 'react';
import { renderToReadableStream } from 'react-dom/server.browser';
import { getNumberFacts } from '@sequentyol/math';
import App from '../App';
import { pageMeta } from '../lib/meta';
import { PAGE_IDS, PAGES } from '../lib/pages';
import type { Route } from '../lib/router';
import { indexedNumbers, passportHref, SITE_ORIGIN } from '../lib/siteLinks';
import { withBody, withHead, withPassportHead } from './html';

export async function renderRoute(route: Route): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(
    <StrictMode>
      <App prerendered={route} />
    </StrictMode>,
    // Without a limit on the chunk size, lazily loaded parts stay where they belong in the HTML.
    {
      progressiveChunkSize: Infinity,
      onError: (error) => {
        failure = error;
      },
    }
  );
  await stream.allReady;
  if (failure) throw failure;
  return new Response(stream).text();
}

function sitemap(paths: readonly string[]): string {
  const urls = paths.map((path) => `  <url><loc>${SITE_ORIGIN}${path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

/** Every file to write, from the index.html that Vite built. */
export async function* prerender(shell: string): AsyncGenerator<readonly [file: string, content: string]> {
  // The worker and the offline copy start from the page without any content.
  yield ['shell.html', shell.replace(/(<meta name="robots" content=")[^"]*/, '$1noindex')];
  yield ['index.html', withBody(shell, await renderRoute({ view: 'home' }), '/')];

  for (const page of PAGE_IDS) {
    const { path, topic } = PAGES[page];
    const body = await renderRoute({ view: 'page', page });
    yield [`${path.slice(1)}.html`, withBody(withHead(shell, pageMeta(page), topic), body, path)];
  }

  const numbers = indexedNumbers();
  for (const n of numbers) {
    const path = passportHref(n);
    const body = await renderRoute({ view: 'number', n });
    yield [`${path.slice(1)}.html`, withBody(withPassportHead(shell, getNumberFacts(n)), body, path)];
  }

  yield ['sitemap.xml', sitemap(['/', ...PAGE_IDS.map((id) => PAGES[id].path)])];
  yield ['sitemap-numbers.xml', sitemap(numbers.map(passportHref))];
}
