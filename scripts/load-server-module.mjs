/**
 * Bundles a module of an app for Node and loads it, so the build can run the
 * app's own React components to write HTML.
 */

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

export async function loadServerModule(root, entry) {
  const outDir = mkdtempSync(join(tmpdir(), 'sequentyol-prerender-'));
  try {
    await build({
      configFile: false,
      root,
      publicDir: false,
      logLevel: 'warn',
      plugins: [react()],
      ssr: { noExternal: true },
      build: {
        ssr: join(root, entry),
        outDir,
        emptyOutDir: false,
        target: 'esnext',
        rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'entry.mjs' } },
      },
    });
    return await import(pathToFileURL(join(outDir, 'entry.mjs')).href);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}
