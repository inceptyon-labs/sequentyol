/**
 * Vite plugin: emits a service worker that precaches the whole build so each
 * site keeps working without a network connection.
 *
 * Pages come from the network first and fall back to the cached shell; hashed
 * files under /assets/ never change, so they are served from the cache first.
 * A new version waits until every open tab is closed, so a running page never
 * loses the files it was loaded with.
 */

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** Files in public/ that only crawlers, social cards or Cloudflare read. */
const NOT_CACHED = /^(_|robots\.txt|sitemap\.xml|og-image|404\.html|.*\.map$)/;

function serviceWorker(name, version, files, shell) {
  return `const PREFIX = ${JSON.stringify(`${name}-`)};
const CACHE = PREFIX + ${JSON.stringify(version)};
const FILES = ${JSON.stringify(files)};
// Module scripts and fonts send an Origin header the precache request did not.
const MATCH = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // Keys come in creation order. Later ones belong to newer versions that are still installing.
      .then((keys) => keys.filter((k) => k.startsWith(PREFIX)))
      .then((keys) => Promise.all(keys.slice(0, Math.max(0, keys.indexOf(CACHE))).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/cdn-cgi/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.open(CACHE).then((cache) => cache.match(${JSON.stringify(shell)}, MATCH))));
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(request, MATCH).then((hit) => hit || fetch(request)));
  } else {
    event.respondWith(
      fetch(request).catch(() => caches.match(request, MATCH).then((hit) => hit || Response.error()))
    );
  }
});
`;
}

/** `shell` is the address of the page that answers every path when there is no connection. */
export function offline(name, { shell = '/' } = {}) {
  let publicDir = '';
  return {
    name: 'sequentyol-offline',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const hash = createHash('sha256');
        const files = [];
        for (const fileName of Object.keys(bundle).sort()) {
          const item = bundle[fileName];
          hash.update(fileName).update(item.type === 'chunk' ? item.code : item.source);
          if (!fileName.endsWith('.map')) files.push(fileName === 'index.html' ? shell : `/${fileName}`);
        }
        for (const fileName of readdirSync(publicDir).sort()) {
          if (NOT_CACHED.test(fileName)) continue;
          hash.update(fileName).update(readFileSync(join(publicDir, fileName)));
          files.push(`/${fileName}`);
        }
        const version = hash.digest('hex').slice(0, 12);
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: serviceWorker(name, version, files, shell) });
      },
    },
  };
}
