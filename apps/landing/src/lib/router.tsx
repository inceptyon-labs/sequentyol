/**
 * The site has few kinds of page, so the address bar is the whole router.
 */

import { startTransition, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { pageAt, type PageId } from './pages';
import { parsePassportPath } from './passportPath';

export type Route =
  | { readonly view: 'home' }
  | { readonly view: 'number'; readonly n: number }
  | { readonly view: 'page'; readonly page: PageId }
  | { readonly view: 'missing' };

const NAVIGATE = 'sequentyol:navigate';

/** Offline, the service worker answers every address with this app, so all paths must resolve. */
function currentRoute(): Route {
  const { pathname, search, hash } = window.location;
  const page = pageAt(pathname);
  if (page) return { view: 'page', page };
  if (!pathname.startsWith('/n/')) return { view: 'home' };
  const path = parsePassportPath(pathname);
  if (path.kind === 'invalid') return { view: 'missing' };
  if (path.kind === 'number') return { view: 'number', n: path.n };
  window.history.replaceState(window.history.state, '', path.to + search + hash);
  return currentRoute();
}

export function navigate(href: string): void {
  window.history.pushState(null, '', href);
  window.dispatchEvent(new Event(NAVIGATE));
}

/** Calls back after a link or Back/Forward changes the address. Returns the unsubscribe function. */
export function onAddressChange(listener: () => void): () => void {
  window.addEventListener(NAVIGATE, listener);
  window.addEventListener('popstate', listener);
  return () => {
    window.removeEventListener(NAVIGATE, listener);
    window.removeEventListener('popstate', listener);
  };
}

interface Arrival {
  readonly route: Route;
  readonly by: 'load' | 'link' | 'history';
}

/** `prerendered` is the page to start from where there is no address bar, in the build. */
export function useRoute(prerendered?: Route): Arrival {
  const [arrival, setArrival] = useState<Arrival>(() => ({ route: prerendered ?? currentRoute(), by: 'load' }));

  useEffect(() => {
    // A transition keeps the old page on screen until the new page's code has loaded.
    const onNavigate = () => startTransition(() => setArrival({ route: currentRoute(), by: 'link' }));
    // Not a transition: the browser restores the scroll position right after this event.
    const onPopState = () => setArrival({ route: currentRoute(), by: 'history' });
    window.addEventListener(NAVIGATE, onNavigate);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener(NAVIGATE, onNavigate);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  return arrival;
}

/**
 * After an in-page navigation, moves focus to the new page's heading. Render it
 * in the same Suspense boundary as the page, so it waits for the page's code.
 */
export function ArrivalFocus({ arrival }: { arrival: Arrival }) {
  useEffect(() => {
    if (arrival.by === 'load') return;
    if (arrival.by === 'link') window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
  }, [arrival]);
  return null;
}

export function AppLink({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (event.defaultPrevented || event.button !== 0 || opensElsewhere) return;
    event.preventDefault();
    navigate(href);
  };
  return <a href={href} onClick={follow} {...props} />;
}
