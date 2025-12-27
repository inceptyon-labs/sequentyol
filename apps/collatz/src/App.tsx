/**
 * Collatz Conjecture Visualizer - Main App
 */

import { useEffect } from 'react';
import { Header, Footer, ThemeSwitcher, useTheme } from '@sequentyol/ui';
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
import { useCollatzStore } from './state/store';

function App() {
  const { theme, setTheme } = useTheme();
  const viewMode = useCollatzStore((s) => s.viewMode);
  const chartMode = useCollatzStore((s) => s.chartMode);

  // Apply theme class to document
  useEffect(() => {
    document.documentElement.classList.remove('theme-light', 'theme-natural', 'theme-dark');
    document.documentElement.classList.add(`theme-${theme}`);
  }, [theme]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Header */}
      <Header
        title="Collatz"
        subtitle="3n+1 Problem Visualizer"
        logo={
          <div className="flex items-center gap-3">
            <img src="/collatz.png" alt="Collatz" className="h-10 w-auto" />
            <a href="https://sequentyol.com" className="text-[var(--muted)] hover:text-[var(--accent)] text-xs">
              ← Sequentyol
            </a>
          </div>
        }
        actions={<ThemeSwitcher theme={theme} setTheme={setTheme} />}
      />

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left sidebar */}
        <ResizableSidebar side="left" defaultWidth={288} minWidth={240} maxWidth={400}>
          <aside className="h-full border-r border-[var(--border)] overflow-y-auto p-4 space-y-4">
            <ComputePanel />
            <SettingsPanel />
          </aside>
        </ResizableSidebar>

        {/* Graph area */}
        <div className="flex-1 relative">
          {viewMode === 'forward' ? (
            chartMode === 'hailstone' ? <HailstoneChart /> : <CollatzGraphView />
          ) : (
            <TreeView />
          )}
        </div>

        {/* Right sidebar */}
        <ResizableSidebar side="right" defaultWidth={288} minWidth={240} maxWidth={400}>
          <aside className="h-full border-l border-[var(--border)] overflow-y-auto p-4 space-y-4">
            <SequencePanel />
            <RecordHolders />
          </aside>
        </ResizableSidebar>
      </main>

      {/* Footer */}
      <Footer
        brand="Collatz Visualizer"
        links={[
          { label: 'Sequentyol', href: 'https://sequentyol.com', external: true },
          { label: 'GitHub', href: 'https://github.com', external: true },
        ]}
      />
    </div>
  );
}

export default App;
