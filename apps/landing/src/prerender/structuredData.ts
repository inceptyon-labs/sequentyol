/**
 * Structured data (JSON-LD) for the pages under sequentyol.com. The home page
 * has its own in index.html, which defines the website and the publisher.
 */

import type { PageMeta } from '../lib/meta';
import { SITE_ORIGIN } from '../lib/siteLinks';

const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const PUBLISHER_ID = 'https://inceptyon.io/#organization';

export interface Topic {
  readonly name: string;
  readonly sameAs?: string;
}

export function structuredData({ title, description, canonical }: PageMeta, topic?: Topic) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        name: title,
        description,
        url: canonical,
        inLanguage: 'en',
        ...(topic && { about: { '@type': 'Thing', ...topic } }),
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': PUBLISHER_ID },
      },
      { '@type': 'WebSite', '@id': WEBSITE_ID, name: 'Sequentyol', url: `${SITE_ORIGIN}/` },
      { '@type': 'Organization', '@id': PUBLISHER_ID, name: 'Inceptyon Labs', url: 'https://inceptyon.io/' },
    ],
  };
}
