/**
 * Registers the service worker emitted by scripts/vite-offline.mjs.
 * Call from production builds only; the dev server has no sw.js.
 */
export function registerOffline(): void {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is optional; the app works without it.
    });
  });
}
