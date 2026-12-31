/**
 * Collatz Conjecture Visualizer - Main App
 */

import { lazy, useEffect, useState, type ComponentType } from 'react';
import { Footer, Header, LazyView, MotionRoot, ShareButton, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import {
  ComputePanel,
  SequencePanel,
  SettingsPanel,
  RecordHolders,
  ResizableSidebar,
  ViewTabs,
  VIEW_TEXT,
} from './components';
import { DrawerBar } from './components/DrawerBar';
import { useCollatzStore, DEFAULT_NUMBER, type View } from './state/store';
import { shareUrl, syncUrl } from './state/links';
import { NARROW_VIEWPORT_QUERY, useMediaQuery } from './hooks/useMediaQuery';

// The graph library is most of the bundle, so each view loads when it is first shown.
const CollatzGraphView = lazy(() => import('./components/CollatzGraphView').then((m) => ({ default: m.CollatzGraphView })));
const TreeView = lazy(() => import('./components/TreeView').then((m) => ({ default: m.TreeView })));
const HailstoneChart = lazy(() => import('./components/HailstoneChart').then((m) => ({ default: m.HailstoneChart })));
const RuleLab = lazy(() => import('./components/RuleLab').then((m) => ({ default: m.RuleLab })));
const CoralView = lazy(() => import('./components/CoralView').then((m) => ({ default: m.CoralView })));

const VIEW_COMPONENTS: Record<View, ComponentType> = {
  graph: CollatzGraphView,
  tree: TreeView,
  hailstone: HailstoneChart,
  rules: RuleLab,
  coral: CoralView,
};

function App() {
  const { theme, setTheme } = useTheme();
  const view = useCollatzStore((s) => s.view);
  const sidebarWidths = useCollatzStore((s) => s.sidebarWidths);
  const setSidebarWidth = useCollatzStore((s) => s.setSidebarWidth);
  const computeSequence = useCollatzStore((s) => s.computeSequence);

  const isNarrow = useMediaQuery(NARROW_VIEWPORT_QUERY);
  const [drawer, setDrawer] = useState<'left' | 'right' | null>(null);
  const closeDrawer = () => setDrawer(null);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  // Never show an empty canvas on first visit.
  useEffect(() => {
    if (useCollatzStore.getState().graph.nodes.size === 0) computeSequence(DEFAULT_NUMBER);
  }, [computeSequence]);

  useEffect(() => syncUrl(), []);

  useEffect(() => {
    if (!isNarrow) setDrawer(null);
  }, [isNarrow]);

  const ViewComponent = VIEW_COMPONENTS[view];
  // The rule lab and the coral are not about one selected number, so they bring their own controls.
  const hasSidebars = view !== 'rules' && view !== 'coral';

  return (
    <MotionRoot>
      <div className="h-dvh flex flex-col bg-theme-bg text-theme-text">
        <Header
          name="Collatz"
          wordmark="Collatz"
          logo={<img src="/collatz.webp" alt="" width={160} height={120} className="h-8 w-auto" />}
          nav={<ViewTabs />}
          about={VIEW_TEXT[view].about}
          actions={
            <>
              <ShareButton label={isNarrow ? 'Share' : 'Copy link'} title="Collatz" url={shareUrl} />
              <ThemeSwitcher theme={theme} setTheme={setTheme} />
            </>
          }
        />

        <main className="flex-1 min-h-0 flex overflow-hidden relative">
          {hasSidebars && (
            <ResizableSidebar
              side="left"
              label="Controls"
              width={sidebarWidths.left}
              onWidthChange={(w) => setSidebarWidth('left', w)}
              minWidth={240}
              maxWidth={420}
              open={leftOpen}
              onToggle={() => setLeftOpen((open) => !open)}
              drawerOpen={drawer === 'left'}
              onDrawerClose={closeDrawer}
            >
              <aside aria-label="Controls" className="h-full overflow-y-auto border-theme-border bg-theme-panel theme-scrollbar lg:border-r">
                <ComputePanel />
                <SettingsPanel />
              </aside>
            </ResizableSidebar>
          )}

          <div className="flex-1 min-w-0 relative">
            <LazyView view={view}>
              <ViewComponent />
            </LazyView>
          </div>

          {hasSidebars && (
            <ResizableSidebar
              side="right"
              label="Details"
              width={sidebarWidths.right}
              onWidthChange={(w) => setSidebarWidth('right', w)}
              minWidth={240}
              maxWidth={420}
              open={rightOpen}
              onToggle={() => setRightOpen((open) => !open)}
              drawerOpen={drawer === 'right'}
              onDrawerClose={closeDrawer}
            >
              <aside aria-label="Details" className="h-full overflow-y-auto border-theme-border bg-theme-panel theme-scrollbar lg:border-l">
                <SequencePanel />
                <RecordHolders />
              </aside>
            </ResizableSidebar>
          )}
        </main>

        {isNarrow && hasSidebars && <DrawerBar open={drawer} onOpen={setDrawer} />}

        <Footer
          compact
          appName="Collatz"
          infoLink={{ label: 'About the problem', href: 'https://en.wikipedia.org/wiki/Collatz_conjecture' }}
          infoText="Works offline"
        />
      </div>
    </MotionRoot>
  );
}

export default App;
