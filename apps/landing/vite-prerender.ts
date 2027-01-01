/**
 * Vite plugin: writes the finished pages, the sitemaps and the worker for /n/*.
 *
 * All of them are written after the main bundle, so the offline plugin does not
 * precache them.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { build, type Plugin } from 'vite';
import { loadServerModule } from '../../scripts/load-server-module.mjs';

export function prerender(): Plugin {
  let root = '';
  let outDir = '';
  return {
    name: 'sequentyol-prerender',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      const pages = await loadServerModule(root, 'src/prerender/index.tsx');
      const shell = readFileSync(join(outDir, 'index.html'), 'utf-8');
      for await (const [file, content] of pages.prerender(shell)) {
        const path = join(outDir, file);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
      }
      await build({
        configFile: false,
        logLevel: 'warn',
        publicDir: false,
        build: {
          outDir,
          emptyOutDir: false,
          target: 'esnext',
          lib: { entry: resolve(root, 'src/worker/index.ts'), formats: ['es'], fileName: () => '_worker.js' },
        },
      });
    },
  };
}
