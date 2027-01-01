/**
 * Vite plugin for the apps: puts the frame of the app (name, explanation, links)
 * in index.html during the build. It shows before the app's code has loaded and
 * can be read without JavaScript. The app replaces it when it starts.
 */

import { loadServerModule } from './load-server-module.mjs';

const EMPTY_ROOT = '<div id="root"></div>';

/** `entry` is a module that exports `renderShell(): string`. */
export function shell(entry = 'src/shell.tsx') {
  let root = '';
  return {
    name: 'sequentyol-shell',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    async transformIndexHtml(html) {
      if (!html.includes(EMPTY_ROOT)) throw new Error(`index.html has no ${EMPTY_ROOT}`);
      const { renderShell } = await loadServerModule(root, entry);
      return html.replace(EMPTY_ROOT, () => `<div id="root">${renderShell()}</div>`);
    },
  };
}
