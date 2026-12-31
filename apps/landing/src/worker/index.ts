/**
 * Cloudflare Pages worker for /n/* (see public/_routes.json).
 *
 * Sends the built index.html with the head rewritten for one number, so links
 * shared in chats and search results describe that number.
 */

import { getNumberFacts } from '@sequentyol/math';
import { isIndexed, parsePassportPath, SITE_ORIGIN } from '../lib/passportPath';
import { renderPassportHtml } from './html';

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
  // _headers names the home page as canonical for every path.
  for (const name of ['link', 'etag', 'content-length', 'content-encoding']) headers.delete(name);
  return headers;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);

    const url = new URL(request.url);
    const path = parsePassportPath(url.pathname);

    if (path.kind === 'invalid') {
      const missing = await env.ASSETS.fetch(request);
      const headers = siteHeaders(missing);
      headers.set('cache-control', 'no-store');
      return new Response(missing.body, { status: 404, headers });
    }

    const home = await env.ASSETS.fetch(new URL('/', url));
    if (!home.ok) return home;
    const headers = siteHeaders(home);

    if (path.kind === 'redirect') {
      headers.delete('content-type');
      headers.set('location', path.to + url.search);
      headers.set('cache-control', REDIRECT_CACHE);
      return new Response(null, { status: 301, headers });
    }

    headers.set('link', `<${SITE_ORIGIN}${url.pathname}>; rel="canonical"`);
    headers.set('cache-control', PAGE_CACHE);
    if (!isIndexed(path.n)) headers.set('x-robots-tag', 'noindex, nofollow');
    const page = renderPassportHtml(await home.text(), getNumberFacts(path.n));
    return new Response(request.method === 'HEAD' ? null : page, { headers });
  },
};
