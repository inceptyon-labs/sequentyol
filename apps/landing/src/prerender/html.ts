/**
 * Rewrites the built index.html for another page: its head, and the text inside #root.
 */

import type { NumberFacts } from '@sequentyol/math';
import { formatNumber } from '../lib/format';
import { passportMeta, type PageMeta } from '../lib/meta';
import { structuredData, type Topic } from './structuredData';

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

export function withHead(html: string, meta: PageMeta, topic?: Topic): string {
  const { title, description, canonical, robots } = meta;
  const jsonLd = scriptJson(structuredData(meta, topic));

  let page = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_match, open: string) => open + escapeHtml(canonical))
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_match, open: string, close: string) =>
      open + jsonLd + close
    );
  page = setContent(page, 'name', 'description', description);
  page = setContent(page, 'name', 'robots', robots);
  page = setContent(page, 'property', 'og:url', canonical);
  page = setContent(page, 'property', 'og:title', title);
  page = setContent(page, 'property', 'og:description', description);
  page = setContent(page, 'name', 'twitter:title', title);
  return setContent(page, 'name', 'twitter:description', description);
}

export function withPassportHead(html: string, facts: NumberFacts): string {
  return withHead(html, passportMeta(facts), { name: `The number ${formatNumber(facts.n)}` });
}

const EMPTY_ROOT = '<div id="root"></div>';

/** Puts the drawn page in #root. main.tsx takes it over when the address is `path`. */
export function withBody(html: string, body: string, path: string): string {
  if (!html.includes(EMPTY_ROOT)) throw new Error(`index.html has no ${EMPTY_ROOT}`);
  return html.replace(EMPTY_ROOT, () => `<div id="root" data-path="${escapeHtml(path)}">${body}</div>`);
}
