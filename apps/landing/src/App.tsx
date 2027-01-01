/**
 * Sequentyol Landing Page App
 */

import { lazy, useEffect, type ComponentType, type LazyExoticComponent, type MouseEvent } from 'react';
import { Footer, LazyView, MotionRoot, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import { HomePage, showDaily } from './HomePage';
import { getNumberFacts } from '@sequentyol/math';
import { applyMeta, HOME_META, MISSING_META, pageMeta, passportMeta } from './lib/meta';
import { PAGE_IDS, PAGES, type PageId } from './lib/pages';
import { AppLink, ArrivalFocus, useRoute, type Route } from './lib/router';

const PassportPage = lazy(() => import('./passport/PassportPage'));
const MissingPage = lazy(() => import('./passport/MissingPage'));
const PAGE_COMPONENTS: Record<PageId, LazyExoticComponent<ComponentType>> = {
  numbers: lazy(() => import('./pages/NumbersPage')),
  unsolved: lazy(() => import('./pages/UnsolvedPage')),
  families: lazy(() => import('./pages/FamiliesPage')),
  coral: lazy(() => import('./pages/CoralPage')),
  about: lazy(() => import('./pages/AboutPage')),
};

function metaFor(route: Route) {
  if (route.view === 'home') return HOME_META;
  if (route.view === 'page') return pageMeta(route.page);
  return route.view === 'number' ? passportMeta(getNumberFacts(route.n)) : MISSING_META;
}

/** On the home page the link only scrolls, so the number that was typed stays. */
function openDaily(event: MouseEvent<HTMLAnchorElement>) {
  if (window.location.pathname === '/' && showDaily()) event.preventDefault();
}

const pageLinks = PAGE_IDS.map((id) => (
  <AppLink key={id} href={PAGES[id].path} className="theme-link">
    {PAGES[id].name}
  </AppLink>
));

/**
 * Keeps the theme out of App: React discards prerendered HTML that gets an
 * update before its code has loaded.
 */
function ThemeControl() {
  const { theme, setTheme } = useTheme();
  return <ThemeSwitcher theme={theme} setTheme={setTheme} />;
}

function App({ prerendered }: { prerendered?: Route }) {
  const arrival = useRoute(prerendered);
  const { route } = arrival;
  const Page = route.view === 'page' ? PAGE_COMPONENTS[route.page] : null;

  useEffect(() => applyMeta(metaFor(route)), [route]);

  return (
    <MotionRoot>
      <div className="min-h-screen flex flex-col">
        <header className="fixed inset-x-0 top-0 z-50 border-b border-theme-border bg-theme-panel">
          <div className="page flex h-14 items-center gap-4 sm:gap-8">
            <AppLink href="/" aria-label="Sequentyol home" className="flex items-center">
              <img src="/s.webp" alt="" width={240} height={192} className="-ml-2 h-8 w-auto dark:brightness-[2.2]" />
              <span className="-ml-3 font-display text-xl font-bold theme-heading sm:text-2xl">equentyol</span>
            </AppLink>
            <nav aria-label="Main" className="ml-auto flex items-center gap-5 text-base font-medium sm:gap-7">
              <a href="/#daily" onClick={openDaily} className="hover:text-theme-primary">
                Daily<span className="hidden sm:inline"> number</span>
              </a>
              <AppLink href={PAGES.numbers.path} className="hidden hover:text-theme-primary md:inline">
                Numbers
              </AppLink>
              <a href="https://collatz.sequentyol.com/" className="hidden hover:text-theme-primary sm:inline">
                Collatz
              </a>
              <a href="https://alyqon.sequentyol.com/" className="hidden hover:text-theme-primary sm:inline">
                Alyqon
              </a>
            </nav>
            <ThemeControl />
          </div>
        </header>

        <main className="flex-1 pt-14">
          <LazyView view={route.view === 'page' ? route.page : route.view} fallback={<div className="min-h-screen" />}>
            {route.view === 'home' && <HomePage />}
            {route.view === 'number' && <PassportPage n={route.n} />}
            {Page && <Page />}
            {route.view === 'missing' && <MissingPage />}
            <ArrivalFocus arrival={arrival} />
          </LazyView>
        </main>

        <Footer pages={pageLinks} />
      </div>
    </MotionRoot>
  );
}

export default App;
