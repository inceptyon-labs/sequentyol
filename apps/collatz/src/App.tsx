/**
 * Collatz Conjecture Visualizer - Main App
 */

import { useEffect } from 'react';
import { Header, Footer, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import {
  CollatzGraphView,
  TreeView,
  ComputePanel,
  SequencePanel,
  SettingsPanel,
  RecordHolders,
} from './components';
import { useCollatzStore } from './state/store';

function App() {
  const { theme, setTheme } = useTheme();
  const viewMode = useCollatzStore((s) => s.viewMode);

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
          <a href="https://sequentyol.com" className="text-[var(--accent)] hover:underline text-sm">
            Sequentyol
          </a>
        }
        actions={<ThemeSwitcher theme={theme} setTheme={setTheme} />}
      />

      {/* Main content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left sidebar */}
        <aside className="w-72 flex-shrink-0 border-r border-[var(--border)] overflow-y-auto p-4 space-y-4">
          <ComputePanel />
          <SettingsPanel />
        </aside>

        {/* Graph area */}
        <div className="flex-1 relative">
          {viewMode === 'forward' ? <CollatzGraphView /> : <TreeView />}
        </div>

        {/* Right sidebar */}
        <aside className="w-72 flex-shrink-0 border-l border-[var(--border)] overflow-y-auto p-4 space-y-4">
          <SequencePanel />
          <RecordHolders />
        </aside>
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
