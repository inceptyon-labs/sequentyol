/**
 * Collatz Conjecture Visualizer - Main App
 */

import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { Button, Header, Footer, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import {
  ComputePanel,
  SequencePanel,
  SettingsPanel,
  RecordHolders,
  ResizableSidebar,
  ViewBar,
} from './components';
import { useCollatzStore, DEFAULT_NUMBER, type View } from './state/store';
import { syncUrl } from './state/links';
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
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);

  // Never show an empty canvas on first visit.
  useEffect(() => {
    if (useCollatzStore.getState().graph.nodes.size === 0) computeSequence(DEFAULT_NUMBER);
  }, [computeSequence]);

  useEffect(() => syncUrl(), []);

  useEffect(() => {
    if (!isNarrow) {
      setLeftOpen(false);
      setRightOpen(false);
    }
  }, [isNarrow]);

  const ViewComponent = VIEW_COMPONENTS[view];
  // The rule lab and the coral are not about one selected number, so they bring their own controls.
  const hasSidebars = view !== 'rules' && view !== 'coral';

  return (
    <div className="h-dvh flex flex-col bg-theme-bg text-theme-text">
      <Header
        title="Collatz"
        subtitle="3n+1 Problem Visualizer"
        logo={<img src="/collatz.webp" alt="" width={160} height={120} className="h-10 w-auto" />}
        actions={
          <>
            {isNarrow && hasSidebars && (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-expanded={leftOpen}
                  onClick={() => setLeftOpen(true)}
                >
                  Controls
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-expanded={rightOpen}
                  onClick={() => setRightOpen(true)}
                >
                  Details
                </Button>
              </>
            )}
            <ThemeSwitcher theme={theme} setTheme={setTheme} />
          </>
        }
      />

      <ViewBar narrow={isNarrow} />

      <main className="flex-1 min-h-0 flex overflow-hidden relative">
        {hasSidebars && (
          <ResizableSidebar
            side="left"
            label="Controls"
            width={sidebarWidths.left}
            onWidthChange={(w) => setSidebarWidth('left', w)}
            minWidth={240}
            maxWidth={420}
            drawerOpen={leftOpen}
            onDrawerClose={() => setLeftOpen(false)}
          >
            <aside className="h-full border-r border-theme-border overflow-y-auto p-4 space-y-4 theme-scrollbar">
              <ComputePanel />
              <SettingsPanel />
            </aside>
          </ResizableSidebar>
        )}

        <div className="flex-1 min-w-0 relative">
          <Suspense fallback={null}>
            <ViewComponent />
          </Suspense>
        </div>

        {hasSidebars && (
          <ResizableSidebar
            side="right"
            label="Details"
            width={sidebarWidths.right}
            onWidthChange={(w) => setSidebarWidth('right', w)}
            minWidth={240}
            maxWidth={420}
            drawerOpen={rightOpen}
            onDrawerClose={() => setRightOpen(false)}
          >
            <aside className="h-full border-l border-theme-border overflow-y-auto p-4 space-y-4 theme-scrollbar">
              <SequencePanel />
              <RecordHolders />
            </aside>
          </ResizableSidebar>
        )}
      </main>

      <Footer
        compact
        appName="Collatz"
        infoLink={{
          label: 'About Collatz Conjecture',
          href: 'https://en.wikipedia.org/wiki/Collatz_conjecture',
        }}
        infoText="Works offline"
      />
    </div>
  );
}

export default App;
