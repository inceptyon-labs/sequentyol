/**
 * Sequentyol Landing Page App
 */

import { lazy, useEffect } from 'react';
import { ThemeSwitcher, useTheme, Footer, LazyView } from '@sequentyol/ui';
import { HomePage } from './HomePage';
import { getNumberFacts } from '@sequentyol/math';
import { applyMeta, HOME_META, MISSING_META, passportMeta } from './lib/meta';
import { AppLink, ArrivalFocus, useRoute, type Route } from './lib/router';

const PassportPage = lazy(() => import('./passport/PassportPage'));
const MissingPage = lazy(() => import('./passport/MissingPage'));

function metaFor(route: Route) {
  if (route.view === 'home') return HOME_META;
  return route.view === 'number' ? passportMeta(getNumberFacts(route.n)) : MISSING_META;
}

function App() {
  const { theme, setTheme } = useTheme();
  const arrival = useRoute();
  const { route } = arrival;

  useEffect(() => applyMeta(metaFor(route)), [route]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-opacity-80 theme-panel border-b theme-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <AppLink href="/" aria-label="Sequentyol home" className="flex items-center gap-0">
            <img src="/s.webp" alt="" width={240} height={192} className="h-8 w-auto" />
            <span className="text-2xl font-display font-bold theme-primary -ml-3">equentyol</span>
          </AppLink>
          <ThemeSwitcher theme={theme} setTheme={setTheme} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-[3.75rem]">
        <LazyView view={route.view} fallback={<div className="min-h-screen" />}>
          {route.view === 'home' && <HomePage />}
          {route.view === 'number' && <PassportPage n={route.n} />}
          {route.view === 'missing' && <MissingPage />}
          <ArrivalFocus arrival={arrival} />
        </LazyView>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
