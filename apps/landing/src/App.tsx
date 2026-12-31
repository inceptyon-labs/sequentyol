/**
 * Sequentyol Landing Page App
 */

import { lazy, useEffect, type MouseEvent } from 'react';
import { Footer, LazyView, MotionRoot, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import { HomePage, showDaily } from './HomePage';
import { getNumberFacts } from '@sequentyol/math';
import { applyMeta, HOME_META, MISSING_META, passportMeta } from './lib/meta';
import { AppLink, ArrivalFocus, useRoute, type Route } from './lib/router';

const PassportPage = lazy(() => import('./passport/PassportPage'));
const MissingPage = lazy(() => import('./passport/MissingPage'));

function metaFor(route: Route) {
  if (route.view === 'home') return HOME_META;
  return route.view === 'number' ? passportMeta(getNumberFacts(route.n)) : MISSING_META;
}

/** On the home page the link only scrolls, so the number that was typed stays. */
function openDaily(event: MouseEvent<HTMLAnchorElement>) {
  if (window.location.pathname === '/' && showDaily()) event.preventDefault();
}

function App() {
  const { theme, setTheme } = useTheme();
  const arrival = useRoute();
  const { route } = arrival;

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
              <a href="https://collatz.sequentyol.com/" className="hidden hover:text-theme-primary sm:inline">
                Collatz
              </a>
              <a href="https://alyqon.sequentyol.com/" className="hidden hover:text-theme-primary sm:inline">
                Alyqon
              </a>
            </nav>
            <ThemeSwitcher theme={theme} setTheme={setTheme} />
          </div>
        </header>

        <main className="flex-1 pt-14">
          <LazyView view={route.view} fallback={<div className="min-h-screen" />}>
            {route.view === 'home' && <HomePage />}
            {route.view === 'number' && <PassportPage n={route.n} />}
            {route.view === 'missing' && <MissingPage />}
            <ArrivalFocus arrival={arrival} />
          </LazyView>
        </main>

        <Footer />
      </div>
    </MotionRoot>
  );
}

export default App;
