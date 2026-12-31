/**
 * Alyqon - Main application component
 * Visual explorer for aliquot sums and iterative sequences
 */

import { lazy, useRef } from 'react';
import { Footer, Header, LazyView, MotionRoot, ShareButton, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import { SequencePanel } from './components/SequencePanel';
import { SettingsPanel } from './components/SettingsPanel';
import { NodeModal } from './components/NodeModal';
import { ComputePanel } from './components/ComputePanel';
import { NoticeBanner } from './components/NoticeBanner';
import { SpecialCases } from './components/SpecialCases';
import { SidebarResizeHandle } from './components/SidebarResizeHandle';
import { SidebarTab } from './components/SidebarTab';
import { ViewSwitch } from './components/ViewSwitch';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useUrlSync } from './hooks/useUrlSync';
import type { View } from './state/links';
import { MAX_SIDEBAR_WIDTH, MIN_SIDEBAR_WIDTH, useStore } from './state/store';
import logo from '../assets/logo.webp';

// The graph library is most of the bundle, so it loads after the page is usable.
const GraphView = lazy(() => import('./components/GraphView').then((m) => ({ default: m.GraphView })));
const ClimbView = lazy(() => import('./components/climb').then((m) => ({ default: m.ClimbView })));
const ClimbSidebar = lazy(() => import('./components/climb').then((m) => ({ default: m.ClimbSidebar })));
const FriendsView = lazy(() => import('./components/friends/FriendsView').then((m) => ({ default: m.FriendsView })));

const VIEW_ABOUT: Record<View, string> = {
  graph: 'Add up the divisors of a number, then do it again',
  climb: 'Follow one number as high as it goes',
  friends: 'Find numbers that lead back to themselves',
};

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
    <MotionRoot>
      <div className="min-h-dvh lg:h-dvh flex flex-col bg-theme-bg">
        <NodeModal />

        <Header
          name="Alyqon"
          wordmark="lyqon"
          logo={<img src={logo} alt="" width={125} height={120} className="h-8 w-auto" />}
          nav={<ViewSwitch />}
          about={VIEW_ABOUT[view]}
          actions={
            <>
              <button
                type="button"
                onClick={toggleSidebar}
                className={`hidden lg:inline-flex ${view === 'friends' ? 'invisible' : ''} items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-medium theme-button-secondary`}
                aria-pressed={sidebarOpen}
                aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              >
                {sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              </button>
              <ShareButton label={isDesktop ? 'Copy link' : 'Share'} title="Alyqon" />
              <ThemeSwitcher theme={theme} setTheme={setTheme} />
            </>
          }
        />

        <main className="flex-1 lg:min-h-0 flex flex-col lg:flex-row w-full relative z-0">
          {showSidebar && (
            <div
              ref={sidebarRef}
              className="relative z-0 flex-shrink-0 border-t border-theme-border bg-theme-panel lg:border-r lg:border-t-0"
              style={isDesktop ? { width: `${sidebarWidth}px`, minWidth: `${MIN_SIDEBAR_WIDTH}px` } : undefined}
            >
              {view === 'climb' ? (
                <aside className="h-full" aria-label="Climb table">
                  <LazyView view="climb">
                    <ClimbSidebar />
                  </LazyView>
                </aside>
              ) : (
                <aside className="h-full overflow-y-auto overflow-x-hidden theme-scrollbar" aria-label="Controls">
                  <NoticeBanner />
                  <ComputePanel />
                  <SequencePanel />
                  <SpecialCases />
                  <SettingsPanel />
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

          {isDesktop && view !== 'friends' && <SidebarTab open={sidebarOpen} left={sidebarWidth} onToggle={toggleSidebar} />}

          {/* The graph stays mounted once opened, so its layout survives a visit to another view. */}
          {graphOpened.current && (
            <div
              className={`order-first lg:order-none h-[60dvh] min-h-[320px] lg:h-auto lg:min-h-0 lg:flex-1 min-w-0 flex-col ${
                view === 'graph' ? 'flex' : 'hidden'
              }`}
            >
              <LazyView view="graph">
                <GraphView />
              </LazyView>
            </div>
          )}
          {view !== 'graph' && (
            <div className="order-first lg:order-none lg:flex-1 min-w-0 lg:min-h-0 flex flex-col">
              <LazyView view={view}>{view === 'climb' ? <ClimbView /> : <FriendsView />}</LazyView>
            </div>
          )}
        </main>

        <Footer
          compact
          appName="Alyqon"
          infoLink={{
            label: 'About the sequences',
            href: 'https://en.wikipedia.org/wiki/Aliquot_sequence',
          }}
          infoText="Works offline"
        />
      </div>
    </MotionRoot>
  );
}

export default App;
