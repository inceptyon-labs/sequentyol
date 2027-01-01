/**
 * Cloudflare Pages worker for /n/* (see public/_routes.json).
 *
 * Numbers that search engines index have a finished HTML file from the build.
 * For the others it sends the empty page with the head rewritten for the
 * number, so links shared in chats still describe it.
 */

import { getNumberFacts } from '@sequentyol/math';
import { isIndexed, parsePassportPath } from '../lib/passportPath';
import { withPassportHead } from '../prerender/html';

interface Env {
  /** The static files of this deployment, served with the rules in _headers. */
  readonly ASSETS: { fetch(input: Request | URL): Promise<Response> };
}

/** Like the home page: the HTML names hashed files that the next deployment replaces. */
const PAGE_CACHE = 'public, max-age=0, must-revalidate';
const REDIRECT_CACHE = 'public, max-age=86400';

/** The site's security headers, without those that describe the original file. */
function siteHeaders(asset: Response): Headers {
  const headers = new Headers(asset.headers);
  for (const name of ['etag', 'content-length', 'content-encoding']) headers.delete(name);
  return headers;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);

    const url = new URL(request.url);
    const path = parsePassportPath(url.pathname);

    if (path.kind === 'invalid') {
      // By its own address: for a missing file under /n/, Pages sends n/404.html, the page of the number 404.
      const missing = await env.ASSETS.fetch(new URL('/404', url));
      const headers = siteHeaders(missing);
      headers.set('cache-control', 'no-store');
      return new Response(missing.body, { status: 404, headers });
    }

    if (path.kind === 'number' && isIndexed(path.n)) return env.ASSETS.fetch(request);

    const shell = await env.ASSETS.fetch(new URL('/shell', url));
    if (!shell.ok) return shell;
    const headers = siteHeaders(shell);

    if (path.kind === 'redirect') {
      headers.delete('content-type');
      headers.set('location', path.to + url.search);
      headers.set('cache-control', REDIRECT_CACHE);
      return new Response(null, { status: 301, headers });
    }

    headers.set('cache-control', PAGE_CACHE);
    headers.set('x-robots-tag', 'noindex, nofollow');
    const page = withPassportHead(await shell.text(), getNumberFacts(path.n));
    return new Response(request.method === 'HEAD' ? null : page, { headers });
  },
};
