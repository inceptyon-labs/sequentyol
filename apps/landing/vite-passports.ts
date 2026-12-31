/**
 * Vite plugin: adds the number pages' worker and sitemap to the build.
 *
 * Both are written after the main bundle, so the offline plugin does not
 * precache them.
 */

import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build, type Plugin } from 'vite';
import { LAST_INDEXED, passportHref, SITE_ORIGIN } from './src/lib/siteLinks';

function sitemap(): string {
  const urls = Array.from(
    { length: LAST_INDEXED },
    (_, i) => `  <url><loc>${SITE_ORIGIN}${passportHref(i + 1)}</loc></url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

export function passports(): Plugin {
  let outDir = '';
  return {
    name: 'sequentyol-passports',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      writeFileSync(join(outDir, 'sitemap-numbers.xml'), sitemap());
      await build({
        configFile: false,
        logLevel: 'warn',
        publicDir: false,
        build: {
          outDir,
          emptyOutDir: false,
          target: 'esnext',
          lib: { entry: resolve(__dirname, 'src/worker/index.ts'), formats: ['es'], fileName: () => '_worker.js' },
        },
      });
    },
  };
}
