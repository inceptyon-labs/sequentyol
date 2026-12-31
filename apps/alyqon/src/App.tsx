/**
 * Alyqon - Main application component
 * Visual explorer for aliquot sums and iterative sequences
 */

import { lazy, Suspense, useRef } from 'react';
import { Footer, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import { SequencePanel } from './components/SequencePanel';
import { SettingsPanel } from './components/SettingsPanel';
import { NodeModal } from './components/NodeModal';
import { ComputePanel } from './components/ComputePanel';
import { NoticeBanner } from './components/NoticeBanner';
import { JumpToNumber } from './components/JumpToNumber';
import { SidebarResizeHandle } from './components/SidebarResizeHandle';
import { ViewSwitch } from './components/ViewSwitch';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useUrlSync } from './hooks/useUrlSync';
import { MAX_SIDEBAR_WIDTH, MIN_SIDEBAR_WIDTH, useStore } from './state/store';
import logo from '../assets/logo.webp';

// The graph library is most of the bundle, so it loads after the page is usable.
const GraphView = lazy(() => import('./components/GraphView').then((m) => ({ default: m.GraphView })));
const ClimbView = lazy(() => import('./components/climb').then((m) => ({ default: m.ClimbView })));
const ClimbSidebar = lazy(() => import('./components/climb').then((m) => ({ default: m.ClimbSidebar })));
const FriendsView = lazy(() => import('./components/friends/FriendsView').then((m) => ({ default: m.FriendsView })));

function App() {
  const { theme, setTheme } = useTheme();
  const view = useStore((s) => s.view);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const sidebarWidth = useStore((s) => s.sidebarWidth);
  const setSidebarWidth = useStore((s) => s.setSidebarWidth);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const sidebarRef = useRef<HTMLDivElement>(null);

  const graphOpened = useRef(false);
  if (view === 'graph') graphOpened.current = true;
  useUrlSync();

  const showSidebar = view !== 'friends' && (!isDesktop || sidebarOpen);

  return (
    <div className="min-h-dvh lg:h-dvh flex flex-col bg-theme-bg">
      <NodeModal />

      <header className="theme-panel border-b sticky top-0 z-20">
        <div className="px-4 lg:px-6 py-3">
          <div className="flex flex-wrap lg:flex-nowrap gap-3 items-center">
            <div className="flex items-center gap-1">
              <img src={logo} alt="" width={125} height={120} className="h-10 w-auto" />
              <h1 aria-label="Alyqon" className="text-2xl sm:text-3xl font-bold tracking-tight theme-heading" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                LYQON
              </h1>
              <div className="text-sm theme-muted hidden sm:block lg:hidden xl:block ml-3">Aliquot Sequence Explorer</div>
            </div>

            <ViewSwitch className="order-last lg:order-none w-full lg:w-auto lg:ml-3" />

            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={toggleSidebar}
                className={`hidden lg:inline-flex ${view === 'friends' ? 'invisible' : ''} items-center gap-1 px-2.5 py-1.5 rounded-lg text-sm font-medium theme-button-secondary`}
                aria-pressed={sidebarOpen}
                aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
                title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={sidebarOpen ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
                  />
                </svg>
                <span>Sidebar</span>
              </button>
              <ThemeSwitcher theme={theme} setTheme={setTheme} />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 lg:min-h-0 flex flex-col lg:flex-row w-full relative z-0">
        {showSidebar && (
          <div
            ref={sidebarRef}
            className="relative z-0 flex-shrink-0 lg:border-r theme-border"
            style={isDesktop ? { width: `${sidebarWidth}px`, minWidth: `${MIN_SIDEBAR_WIDTH}px` } : undefined}
          >
            {view === 'climb' ? (
              <aside className="h-full" aria-label="Climb table">
                <Suspense fallback={null}>
                  <ClimbSidebar />
                </Suspense>
              </aside>
            ) : (
              <aside className="h-full overflow-y-auto overflow-x-hidden p-6" aria-label="Controls">
                <div className="space-y-6">
                  <NoticeBanner />
                  <JumpToNumber />
                  <ComputePanel />
                  <SequencePanel />
                  <SettingsPanel />
                </div>
              </aside>
            )}

            <SidebarResizeHandle
              width={sidebarWidth}
              min={MIN_SIDEBAR_WIDTH}
              max={MAX_SIDEBAR_WIDTH}
              onResize={setSidebarWidth}
              getLeft={() => sidebarRef.current?.getBoundingClientRect().left ?? 0}
            />
          </div>
        )}

        {/* The graph stays mounted once opened, so its layout survives a visit to another view. */}
        {graphOpened.current && (
          <div
            className={`order-first lg:order-none h-[60dvh] min-h-[320px] lg:h-auto lg:min-h-0 lg:flex-1 min-w-0 flex-col p-3 lg:p-4 ${
              view === 'graph' ? 'flex' : 'hidden'
            }`}
          >
            <Suspense fallback={null}>
              <GraphView />
            </Suspense>
          </div>
        )}
        {view !== 'graph' && (
          <div className="order-first lg:order-none lg:flex-1 min-w-0 lg:min-h-0 flex flex-col p-3 lg:p-4">
            <Suspense fallback={null}>{view === 'climb' ? <ClimbView /> : <FriendsView />}</Suspense>
          </div>
        )}
      </main>

      <Footer
        compact
        appName="Alyqon"
        infoLink={{
          label: 'About Aliquot Sequences',
          href: 'https://en.wikipedia.org/wiki/Aliquot_sequence',
        }}
        infoText="Works offline"
      />
    </div>
  );
}

export default App;
