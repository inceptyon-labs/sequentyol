/**
 * Collatz Conjecture Visualizer - Main App
 */

import { useEffect, useState } from 'react';
import { Button, Header, Footer, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import {
  CollatzGraphView,
  TreeView,
  HailstoneChart,
  ComputePanel,
  SequencePanel,
  SettingsPanel,
  RecordHolders,
  ResizableSidebar,
} from './components';
import { useCollatzStore, DEFAULT_NUMBER } from './state/store';
import { NARROW_VIEWPORT_QUERY, useMediaQuery } from './hooks/useMediaQuery';

function App() {
  const { theme, setTheme } = useTheme();
  const viewMode = useCollatzStore((s) => s.viewMode);
  const chartMode = useCollatzStore((s) => s.chartMode);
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

  useEffect(() => {
    if (!isNarrow) {
      setLeftOpen(false);
      setRightOpen(false);
    }
  }, [isNarrow]);

  const view =
    viewMode === 'tree' ? <TreeView /> : chartMode === 'hailstone' ? <HailstoneChart /> : <CollatzGraphView />;

  return (
    <div className="h-dvh flex flex-col bg-theme-bg text-theme-text">
      <Header
        title="Collatz"
        subtitle="3n+1 Problem Visualizer"
        logo={<img src="/collatz.png" alt="" className="h-10 w-auto" />}
        actions={
          <>
            {isNarrow && (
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

      <main className="flex-1 min-h-0 flex overflow-hidden relative">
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

        <div className="flex-1 min-w-0 relative">{view}</div>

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
      </main>

      <Footer
        appName="Collatz"
        infoLink={{
          label: 'About Collatz Conjecture',
          href: 'https://en.wikipedia.org/wiki/Collatz_conjecture',
        }}
        infoText="Local & Offline"
      />
    </div>
  );
}

export default App;
