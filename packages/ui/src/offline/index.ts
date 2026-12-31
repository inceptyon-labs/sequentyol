const RELOADED_KEY = 'sequentyol:reloaded-at';
const RELOAD_GAP_MS = 60_000;

/**
 * A page left open across a release can ask for a file that no longer exists.
 * Reloading once picks up the new version.
 */
function reloadOnMissingChunk(): void {
  window.addEventListener('vite:preloadError', () => {
    if (!navigator.onLine) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(RELOADED_KEY)) < RELOAD_GAP_MS) return;
      sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  });
}

/**
 * Registers the service worker emitted by scripts/vite-offline.mjs.
 * Call from production builds only; the dev server has no sw.js.
 */
export function registerOffline(): void {
  reloadOnMissingChunk();
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is optional; the app works without it.
    });
  });
}
