/**
 * Rewrites the head of the built index.html for one number.
 */

import { formatNumber } from '../lib/format';
import type { NumberFacts } from '@sequentyol/math';
import { passportMeta } from '../lib/meta';
import { SITE_ORIGIN } from '../lib/passportPath';

const ENTITIES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

/** JSON for a <script> element, where "</script>" must not appear. */
const scriptJson = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c');

function setContent(html: string, attribute: 'name' | 'property', key: string, content: string): string {
  const tag = new RegExp(`(<meta ${attribute}="${key}" content=")[^"]*`);
  return html.replace(tag, (_match, open: string) => open + escapeHtml(content));
}

export function renderPassportHtml(html: string, facts: NumberFacts): string {
  const { title, description, canonical, robots } = passportMeta(facts);
  const jsonLd = scriptJson({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: canonical,
    about: { '@type': 'Thing', name: `The number ${formatNumber(facts.n)}` },
    isPartOf: { '@type': 'WebSite', name: 'Sequentyol', url: `${SITE_ORIGIN}/` },
    publisher: { '@type': 'Organization', name: 'Inceptyon Labs', url: 'https://inceptyon.io/' },
  });

  let page = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_match, open: string) => open + escapeHtml(canonical))
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_match, open: string, close: string) =>
      open + jsonLd + close
    );
  page = setContent(page, 'name', 'title', title);
  page = setContent(page, 'name', 'description', description);
  page = setContent(page, 'name', 'robots', robots);
  page = setContent(page, 'property', 'og:url', canonical);
  page = setContent(page, 'property', 'og:title', title);
  page = setContent(page, 'property', 'og:description', description);
  page = setContent(page, 'name', 'twitter:url', canonical);
  page = setContent(page, 'name', 'twitter:title', title);
  return setContent(page, 'name', 'twitter:description', description);
}
